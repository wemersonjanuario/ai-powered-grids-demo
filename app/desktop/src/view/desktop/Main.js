/**
 * Desktop main view: the shared shell with KPI cards above the sales grid.
 * (Ext.app.Profile#mainView takes a class name, so each profile gets a small subclass.)
 */
Ext.define('SalesPerf.view.desktop.Main', {
    extend: 'SalesPerf.view.main.Main',
    xtype: 'salesperf-desktop-main',

    requires: [
        'SalesPerf.view.desktop.KpiHeader',
        'SalesPerf.view.desktop.SalesGrid'
    ],

    centerView: {
        xtype: 'container',
        layout: {
            type: 'vbox',
            align: 'stretch'
        },
        items: [{
            xtype: 'salesperf-kpi-header'
        }, {
            xtype: 'salesperf-sales-grid',
            flex: 1
        }]
    }
});
