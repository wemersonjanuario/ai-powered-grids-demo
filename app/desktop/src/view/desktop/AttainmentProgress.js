/**
 * Quota attainment bar for the grid's widgetcell. The bar is capped at 100% width,
 * the text shows the real value, and >= 100% switches to the amber accent.
 */
Ext.define('SalesPerf.view.desktop.AttainmentProgress', {
    extend: 'Ext.Progress',
    xtype: 'salesperf-attainment-progress',

    requires: ['SalesPerf.util.Format'],

    cls: 'sp-attainment',
    animate: false,

    updateValue: function (value, oldValue) {
        var attainment = value || 0;

        this.callParent([Math.min(attainment, 1), Math.min(oldValue || 0, 1)]);
        this.toggleCls('sp-attainment-over', attainment >= 1);
        this.setText(SalesPerf.util.Format.percent(attainment, 0));
    }
});
