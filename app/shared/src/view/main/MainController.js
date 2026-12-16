/**
 * Dark mode: `sp-dark` class on <body> switches the --sp-* tokens, and
 * Ext.theme.Material.setDarkMode() switches the Material base theme.
 * The choice is stored in localStorage ('salesperf.theme'); on first load
 * we follow prefers-color-scheme.
 */
Ext.define('SalesPerf.view.main.MainController', {
    extend: 'Ext.app.ViewController',
    alias: 'controller.salesperf-main',

    requires: ['SalesPerf.util.Theme'],

    storageKey: 'salesperf.theme',

    init: function () {
        var dark = this.getInitialDark();

        this.getViewModel().set('dark', dark);
        this.applyTheme(dark);
    },

    onThemeToggle: function () {
        var vm = this.getViewModel(),
            dark = !vm.get('dark');

        vm.set('dark', dark);
        this.applyTheme(dark);
        localStorage.setItem(this.storageKey, dark ? 'dark' : 'light');
    },

    privates: {
        getInitialDark: function () {
            var stored = localStorage.getItem(this.storageKey);

            if (stored === 'dark' || stored === 'light') {
                return stored === 'dark';
            }

            return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
        },

        applyTheme: function (dark) {
            var material = Ext.theme.Material;

            Ext.getBody().toggleCls('sp-dark', dark);

            // Fashion is needed to recompile the Material dynamic variables at runtime.
            if (material && material.hasFashion()) {
                material.setDarkMode(dark);
            }

            this.syncToggleAria(dark);
            SalesPerf.util.Theme.fireThemeChange(dark);
        },

        /**
         * The toggle is icon-only. Modern Button doesn't apply ariaLabel/ariaAttributes,
         * so label its native <button> (Button#ariaEl = buttonElement) directly.
         */
        syncToggleAria: function (dark) {
            var button = this.lookup('themeToggle'),
                el = button && button.buttonElement;

            if (el) {
                el.set({
                    'aria-label': 'Dark mode',
                    'aria-pressed': dark ? 'true' : 'false'
                });
            }
        }
    }
});
