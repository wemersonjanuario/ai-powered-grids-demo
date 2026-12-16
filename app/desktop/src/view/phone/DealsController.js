/**
 * Phone deals list: groups the 'deals' store by stage (pipeline order), search and
 * "Mark as Won" (swipe, or tap a deal → action sheet, so the action never depends on a gesture).
 *
 * The list works on the global 'deals' store directly: pullrefresh calls store.fetch() on the
 * list's store, which a chained store doesn't have. The grouper and search filter this controller
 * adds are removed in destroy(), so no state leaks into other views using the store.
 */
Ext.define('SalesPerf.view.phone.DealsController', {
    extend: 'Ext.app.ViewController',
    alias: 'controller.salesperf-phone-deals',

    requires: [
        'Ext.ActionSheet',
        'SalesPerf.data.Generator',
        'SalesPerf.util.Deals',
        'SalesPerf.util.Format'
    ],

    searchFilterId: 'phone-search',

    init: function (list) {
        var order = {};

        SalesPerf.data.Generator.stages.forEach(function (stage, index) {
            order[stage.name] = index;
        });

        // Groups in pipeline order: Prospect → … → Won → Lost.
        // The grouper sorts both records and the groups themselves (Ext.util.Group).
        function stageOf(item) {
            return item.isGroup ? item.getGroupKey() : item.data.stage;
        }

        this.store = SalesPerf.util.Deals.sourceStore(list);
        this.store.setGrouper({
            property: 'stage',
            sorterFn: function (a, b) {
                return order[stageOf(a)] - order[stageOf(b)];
            }
        });
    },

    destroy: function () {
        var store = this.store;

        if (store && !store.destroyed) {
            store.setGrouper(null);
            store.removeFilter(this.searchFilterId);
        }

        Ext.destroy(this.actionSheet);
        this.callParent();
    },

    onSearchChange: function (field, value) {
        var Deals = SalesPerf.util.Deals,
            query = Deals.normalizeQuery(value);

        if (query === this.lastQuery) {
            return;
        }

        this.lastQuery = query;
        Deals.applySearch(this.store, this.searchFilterId, query);
    },

    /**
     * listswiper action: list, { record, item, action }
     */
    onMarkWon: function (list, info) {
        this.markWon(info.record);
    },

    /**
     * Tap on a deal: action sheet with "Mark as Won" (accessible alternative to the swipe).
     */
    onDealTap: function (list, location) {
        var me = this,
            record = location.record,
            sheet = me.actionSheet;

        if (!record) {
            return;
        }

        if (!sheet) {
            sheet = me.actionSheet = Ext.create('Ext.ActionSheet', {
                cls: 'sp-deal-actions',
                items: [{
                    xtype: 'component',
                    itemId: 'title',
                    cls: 'sp-deal-actions-title'
                }, {
                    itemId: 'won',
                    text: 'Mark as Won',
                    iconCls: 'x-fa fa-trophy',
                    ui: 'action',
                    handler: function () {
                        me.markWon(sheet.dealRecord);
                        sheet.hide();
                    }
                }, {
                    itemId: 'cancel',
                    text: 'Cancel',
                    handler: function () {
                        sheet.hide();
                    }
                }]
            });
        }

        sheet.dealRecord = record;
        sheet.down('#title').setHtml(Ext.htmlEncode(record.get('rep') + ' · ' + record.get('product') +
            ' · ' + SalesPerf.util.Format.money(record.get('revenue'), true)));
        sheet.down('#won').setDisabled(record.get('stage') === 'Won');
        sheet.show();
    },

    privates: {
        markWon: function (record) {
            if (record && record.get('stage') !== 'Won') {
                record.set({
                    stage: 'Won',
                    probability: 1
                });
            }
        }
    }
});
