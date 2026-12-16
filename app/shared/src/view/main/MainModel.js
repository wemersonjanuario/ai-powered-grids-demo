Ext.define('SalesPerf.view.main.MainModel', {
    extend: 'Ext.app.ViewModel',
    alias: 'viewmodel.salesperf-main',

    data: {
        dark: false
    },

    formulas: {
        // Show the mode you switch *to*: moon in light mode, sun in dark mode.
        themeIconCls: function (get) {
            return get('dark') ? 'x-fa fa-sun' : 'x-fa fa-moon';
        },

        themeTooltip: function (get) {
            return get('dark') ? 'Switch to light mode' : 'Switch to dark mode';
        }
    }
});
