/**
 * App shell shared by both profiles: top toolbar (title + theme toggle) and a center area
 * that the Desktop / Phone views fill in.
 */
Ext.define('SalesPerf.view.main.Main', {
    extend: 'Ext.Container',
    xtype: 'salesperf-main',

    requires: [
        'Ext.Toolbar',
        'Ext.Button',
        'SalesPerf.view.main.MainController',
        'SalesPerf.view.main.MainModel'
    ],

    controller: 'salesperf-main',
    viewModel: 'salesperf-main',

    cls: 'sp-main',
    layout: 'fit',

    items: [{
        xtype: 'toolbar',
        docked: 'top',
        cls: 'sp-app-toolbar',
        items: [{
            xtype: 'component',
            cls: 'sp-app-title',
            html: 'Sales Performance'
        }, '->', {
            xtype: 'button',
            reference: 'themeToggle',
            cls: 'sp-theme-toggle',
            handler: 'onThemeToggle',
            bind: {
                iconCls: '{themeIconCls}',
                tooltip: '{themeTooltip}'
            }
        }]
    }, {
        xtype: 'container',
        reference: 'center',
        cls: 'sp-center',
        layout: 'fit'
    }],

    /**
     * @cfg {Object} centerView
     * Component config placed in the center area. Each profile sets its own
     * (e.g. the Desktop profile puts the sales grid here).
     */
    centerView: null,

    initialize: function () {
        this.callParent();

        if (this.centerView) {
            this.lookup('center').add(this.centerView);
        }
    }
});
