/**
 * 12-month revenue sparkline for the grid's widgetcell. Sparklines draw on a canvas,
 * so colors come from the --sp-* tokens at runtime and refresh on light/dark switch.
 */
Ext.define('SalesPerf.view.desktop.TrendSparkline', {
    extend: 'Ext.sparkline.Line',
    xtype: 'salesperf-trend-sparkline',

    requires: ['SalesPerf.util.Theme'],

    // Coalesce config changes (values on row recycle, 5 token colors) into one redraw per frame.
    bufferRedraw: true,

    height: 24,
    lineWidth: 1.5,
    spotRadius: 2,
    minSpotColor: false,
    maxSpotColor: false,

    constructor: function (config) {
        this.callParent([config]);
        this.syncTokenColors();
        Ext.on(SalesPerf.util.Theme.themeChangeEvent, this.syncTokenColors, this);
    },

    destroy: function () {
        Ext.un(SalesPerf.util.Theme.themeChangeEvent, this.syncTokenColors, this);
        this.callParent();
    },

    privates: {
        syncTokenColors: function () {
            var theme = SalesPerf.util.Theme,
                brand = theme.token('--sp-brand');

            this.setLineColor(brand);
            this.setSpotColor(brand);
            this.setFillColor(theme.token('--sp-brand-subtle'));
            this.setHighlightLineColor(theme.token('--sp-text-2'));
            this.setHighlightSpotColor(theme.token('--sp-accent'));
        }
    }
});
