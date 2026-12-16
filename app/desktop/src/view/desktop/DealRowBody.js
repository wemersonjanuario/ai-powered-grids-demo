/**
 * Row expander body for SalesGrid: country, probability and a larger 12-month trend.
 *
 * The grid row calls setRecord() on its body whenever the row is (re)used, so the panel
 * is filled straight from the record: no per-row ViewModel needed (sparklines are
 * Ext.Widgets and can't bind anyway).
 */
Ext.define('SalesPerf.view.desktop.DealRowBody', {
    extend: 'Ext.grid.RowBody',
    xtype: 'salesperf-deal-rowbody',

    requires: [
        'Ext.Container',
        'SalesPerf.util.Format',
        'SalesPerf.view.desktop.TrendSparkline'
    ],

    widget: {
        xtype: 'container',
        cls: 'sp-deal-detail',
        layout: {
            type: 'hbox',
            align: 'center'
        },
        items: [{
            xtype: 'component',
            itemId: 'meta',
            cls: 'sp-deal-detail-meta'
        }, {
            xtype: 'container',
            cls: 'sp-deal-detail-trend',
            items: [{
                xtype: 'component',
                cls: 'sp-detail-label',
                html: '12-month trend'
            }, {
                xtype: 'salesperf-trend-sparkline',
                itemId: 'trend',
                width: 360,
                height: 64,
                lineWidth: 2,
                spotRadius: 3
            }]
        }]
    },

    updateWidget: function (widget, oldWidget) {
        this.callParent([widget, oldWidget]);
        this.syncDetail();
    },

    updateRecord: function (record, oldRecord) {
        this.callParent([record, oldRecord]);
        this.syncDetail();
    },

    privates: {
        syncDetail: function () {
            var widget = this.getWidget(),
                record = this.getRecord(),
                Format = SalesPerf.util.Format,
                data;

            if (!widget || !record) {
                return;
            }

            data = record.data;

            widget.down('#meta').setHtml(
                '<div class="sp-detail-item"><span class="sp-detail-label">Country</span>' +
                '<span class="sp-detail-value">' + Ext.htmlEncode(data.country) + '</span></div>' +
                '<div class="sp-detail-item"><span class="sp-detail-label">Probability</span>' +
                '<span class="sp-detail-value">' + Ext.htmlEncode(Format.percent(data.probability, 0)) +
                '</span></div>');

            widget.down('#trend').setValues(data.trend);
        }
    }
});
