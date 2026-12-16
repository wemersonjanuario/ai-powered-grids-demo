/**
 * Phone main view: the shared shell (title bar + theme toggle top-right) with a
 * bottom tab bar: Leaderboard and Deals. No desktop classes are used here.
 */
Ext.define('SalesPerf.view.phone.Main', {
    extend: 'SalesPerf.view.main.Main',
    xtype: 'salesperf-phone-main',

    requires: [
        'Ext.tab.Panel',
        'SalesPerf.view.phone.Leaderboard',
        'SalesPerf.view.phone.Deals'
    ],

    cls: 'sp-main sp-phone-main',

    centerView: {
        xtype: 'tabpanel',
        cls: 'sp-phone-tabs',
        tabBarPosition: 'bottom',
        items: [{
            xtype: 'salesperf-phone-leaderboard',
            title: 'Leaderboard',
            iconCls: 'x-fa fa-trophy'
        }, {
            xtype: 'salesperf-phone-deals',
            title: 'Deals',
            iconCls: 'x-fa fa-list'
        }]
    }
});
