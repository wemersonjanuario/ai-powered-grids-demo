/**
 * Access to the --sp-* design tokens from JS, for canvas-based widgets (sparklines)
 * that can't be styled with CSS. Never hard-code colors: read the token instead.
 *
 *     SalesPerf.util.Theme.token('--sp-brand'); // "#5B5FC7" (or the dark value)
 *
 * The 'salesperfthemechange' global event (Ext.on) fires after light/dark switches.
 */
Ext.define('SalesPerf.util.Theme', {
    singleton: true,

    themeChangeEvent: 'salesperfthemechange',

    /**
     * @param {String} name CSS custom property, e.g. '--sp-brand'
     * @return {String} its current value on <body>
     */
    token: function (name) {
        return window.getComputedStyle(document.body).getPropertyValue(name).trim();
    },

    /**
     * Tells token-based widgets to re-read their colors.
     * @param {Boolean} dark
     */
    fireThemeChange: function (dark) {
        Ext.GlobalEvents.fireEvent(this.themeChangeEvent, dark);
    }
});
