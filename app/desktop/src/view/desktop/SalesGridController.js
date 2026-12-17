/**
 * Renderers, search, grouping, dataset switching and export for SalesPerf.view.desktop.SalesGrid.
 * Renderers stay cheap: string building only, no DOM access, formatting via SalesPerf.util.Format.
 */
Ext.define('SalesPerf.view.desktop.SalesGridController', {
    extend: 'Ext.app.ViewController',
    alias: 'controller.salesperf-sales-grid',

    requires: [
        'SalesPerf.util.Format',
        'SalesPerf.util.Deals'
    ],

    /**
     * @property {Number} pivotMinWidth Window width (px) under which the pivot opens maximized.
     */
    pivotMinWidth: 760,

    stageCls: {
        Won: 'sp-pill-success',
        Lost: 'sp-pill-danger'
    },

    init: function (grid) {
        var store = SalesPerf.util.Deals.sourceStore(grid);

        // The store is global and outlives this view: keep a handle to remove the listeners.
        this.storeListeners = store.on({
            datachanged: 'onStoreChange',
            update: 'onStoreChange',
            scope: this,
            destroyable: true
        });

        grid.on('painted', 'onFirstPaint', this, { single: true });
    },

    destroy: function () {
        Ext.destroy(this.storeListeners, this.pivotDialog, this.pivotResizeListener);
        this.callParent();
    },

    // ------------------------------------------------------------------ Renderers

    renderRep: function (value) {
        var Format = SalesPerf.util.Format;

        return '<div class="sp-rep">' +
            '<span class="sp-avatar" aria-hidden="true">' + Ext.htmlEncode(Format.initials(value)) + '</span>' +
            '<span class="sp-rep-name">' + Ext.htmlEncode(value) + '</span>' +
            '</div>';
    },

    renderStage: function (value) {
        var cls = this.stageCls[value] || 'sp-pill-neutral';

        return '<span class="sp-pill ' + cls + '">' + Ext.htmlEncode(value) + '</span>';
    },

    renderMoney: function (value) {
        return SalesPerf.util.Format.money(value, true);
    },

    renderPercent: function (value) {
        return SalesPerf.util.Format.percent(value, 0);
    },

    renderGrowth: function (value) {
        return SalesPerf.util.Format.deltaHtml(value);
    },

    // ------------------------------------------------------------------ Toolbar

    /**
     * Buffered 300ms in the view. Matches rep, country or product (case-insensitive).
     */
    onSearchChange: function (field, value) {
        var Deals = SalesPerf.util.Deals,
            query = Deals.normalizeQuery(value);

        if (query === this.lastQuery) {
            return;
        }

        this.lastQuery = query;
        Deals.applySearch(Deals.sourceStore(this.getView()), 'search', query);
    },

    onGroupByChange: function (segmented, value) {
        var store = SalesPerf.util.Deals.sourceStore(this.getView());

        if (!value || value === 'none') {
            store.setGrouper(null);
        }
        else {
            store.setGrouper({ property: value });
        }
    },

    /**
     * Regenerates the dataset with the chosen row count, behind a mask.
     */
    onDatasetSelect: function (item) {
        var me = this,
            grid = me.getView(),
            store = SalesPerf.util.Deals.sourceStore(grid),
            count = item.count;

        me.lookup('datasetButton').setText('Dataset: ' + (count / 1000) + 'K');
        grid.setMasked({
            xtype: 'loadmask',
            message: 'Generating ' + Ext.util.Format.number(count, '0,000') + ' rows…'
        });

        // Let the mask paint before the main thread is busy generating.
        Ext.raf(function () {
            Ext.defer(function () {
                var start = performance.now(),
                    generateMs = store.loadDeals(count);

                // "Rendered" = record creation + grid refresh, measured up to the next paint
                // (total time minus generation).
                Ext.raf(function () {
                    var renderMs = Math.round(performance.now() - start) - generateMs;

                    grid.setMasked(false);
                    me.updateDatasetStatus(count, generateMs, renderMs);
                });
            }, 1);
        });
    },

    onExportExcel: function () {
        this.exportAs('xlsx', 'xlsx');
    },

    onExportCsv: function () {
        this.exportAs('csv', 'csv');
    },

    privates: {
        onStoreChange: function () {
            SalesPerf.util.Deals.clearRevenueCache();
        },

        onFirstPaint: function () {
            var store = SalesPerf.util.Deals.sourceStore(this.getView());

            this.updateDatasetStatus(store.getCount(), store.generateMs,
                Math.round(performance.now() - store.loadedAt));
        },

        updateDatasetStatus: function (rows, generateMs, renderMs) {
            this.lookup('datasetStatus').setHtml(Ext.htmlEncode(
                Ext.util.Format.number(rows, '0,000') + ' rows · generated in ' +
                generateMs + ' ms · rendered in ' + renderMs + ' ms'));
        },

        /**
         * Exports the rows currently in the store (filters and grouping applied).
         * @param {String} type exporter alias ('xlsx' or 'csv')
         * @param {String} ext file extension
         */
        exportAs: function (type, ext) {
            var grid = this.getView(),
                date = Ext.Date.format(new Date(), 'Y-m-d');

            grid.setMasked({ xtype: 'loadmask', message: 'Preparing export…' });

            grid.saveDocumentAs({
                type: type,
                title: 'Sales Performance',
                fileName: 'sales-performance-' + date + '.' + ext
            }).then(function () {
                grid.setMasked(false);
            }, function () {
                grid.setMasked(false);
            });
        }
    },

    /**
     * Opens the revenue pivot (region × product). The dialog is destroyed on close, which
     * also removes the matrix's listeners from the 'deals' store.
     */
    onOpenPivot: function () {
        var me = this;

        Ext.destroy(me.pivotDialog, me.pivotResizeListener);
        me.pivotDialog = Ext.create({
            xtype: 'salesperf-pivot-dialog',
            // region + 6 value columns need ~720px; below that use the whole window
            // instead of scrolling the pivot sideways
            maximized: me.pivotWasNarrow = me.isNarrowWindow(Ext.dom.Element.getViewportWidth()),
            listeners: {
                destroy: function () {
                    me.pivotResizeListener = Ext.destroy(me.pivotResizeListener);
                }
            }
        });

        // keep that rule while the dialog is open (fires once per animation frame)
        me.pivotResizeListener = Ext.on({
            resize: 'onWindowResize',
            scope: me,
            destroyable: true
        });

        me.pivotDialog.show();
    },

    /**
     * Maximizes / restores the open pivot when the window crosses {@link #pivotMinWidth}.
     * Only acts on a change, so a user who maximized or restored it by hand is left alone
     * until the threshold is crossed again.
     * @param {Number} width new window width
     * @private
     */
    onWindowResize: function (width) {
        var dialog = this.pivotDialog,
            narrow = this.isNarrowWindow(width);

        if (dialog && !dialog.destroyed && narrow !== this.pivotWasNarrow) {
            dialog.setMaximized(narrow);
        }

        this.pivotWasNarrow = narrow;
    },

    /**
     * @param {Number} width window width in px
     * @return {Boolean}
     * @private
     */
    isNarrowWindow: function (width) {
        return width < this.pivotMinWidth;
    }
});
