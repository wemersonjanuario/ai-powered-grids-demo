/**
 * Four KPI cards above the desktop grid. Values come from the ViewModel, which the
 * controller keeps in sync with the 'deals' store (filters, edits, dataset changes).
 */
Ext.define('SalesPerf.view.desktop.KpiHeader', {
    extend: 'Ext.Container',
    xtype: 'salesperf-kpi-header',

    requires: [
        'SalesPerf.view.desktop.KpiHeaderController',
        'SalesPerf.view.desktop.KpiHeaderModel'
    ],

    controller: 'salesperf-kpi-header',
    viewModel: 'salesperf-kpi-header',

    cls: 'sp-kpi-header',

    layout: {
        type: 'hbox',
        align: 'stretch'
    },

    defaults: {
        xtype: 'container',
        cls: 'sp-card sp-kpi-card',
        flex: 1
    },

    items: [{
        items: [{
            xtype: 'component',
            cls: 'sp-kpi-label',
            html: 'Total revenue'
        }, {
            xtype: 'component',
            cls: 'sp-kpi-value',
            bind: { html: '{revenueText}' }
        }]
    }, {
        items: [{
            xtype: 'component',
            cls: 'sp-kpi-label',
            html: 'Avg attainment'
        }, {
            xtype: 'component',
            cls: 'sp-kpi-value',
            bind: {
                html: '{attainmentText}',
                userCls: '{attainmentCls}'
            }
        }]
    }, {
        items: [{
            xtype: 'component',
            cls: 'sp-kpi-label',
            html: 'Deals won'
        }, {
            xtype: 'component',
            cls: 'sp-kpi-value',
            bind: { html: '{wonText}' }
        }]
    }, {
        items: [{
            xtype: 'component',
            cls: 'sp-kpi-label',
            html: 'Avg growth'
        }, {
            xtype: 'component',
            cls: 'sp-kpi-value',
            bind: { html: '{growthHtml}' }
        }]
    }]
});
