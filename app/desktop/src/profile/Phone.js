Ext.define('SalesPerf.profile.Phone', {
    extend: 'Ext.app.Profile',

    requires: ['SalesPerf.view.phone.Main'],

    // Shell + bottom tabs (Leaderboard, Deals)
    mainView: 'SalesPerf.view.phone.Main',

    isActive: function () {
        return !!Ext.platformTags.phone;
    }
});
