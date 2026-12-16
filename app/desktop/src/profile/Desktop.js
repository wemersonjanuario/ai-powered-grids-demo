Ext.define('SalesPerf.profile.Desktop', {
    extend: 'Ext.app.Profile',

    requires: ['SalesPerf.view.desktop.Main'],

    // Shell + sales grid in the center
    mainView: 'SalesPerf.view.desktop.Main',

    isActive: function () {
        return !Ext.platformTags.phone;
    }
});
