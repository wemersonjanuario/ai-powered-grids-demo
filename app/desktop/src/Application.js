Ext.define('SalesPerf.Application', {
	extend: 'Ext.app.Application',
	name: 'SalesPerf',
	// Explicit list (no 'SalesPerf.*'): keeps the unused ext-gen template views out of the build.
	// Profiles are loaded from `profiles`; each profile requires its own mainView.
	requires: ['Ext.MessageBox', 'SalesPerf.store.Deals'],

	// Each profile supplies its own mainView (Main shell + profile-specific center).
	profiles: ['Desktop', 'Phone'],

	removeSplash: function () {
		Ext.getBody().removeCls('launching')
		var elem = document.getElementById("splash")
		elem.parentNode.removeChild(elem)
	},

	// Runs before the profile's mainView is created, so the views can bind to store 'deals'.
	init: function () {
		// Global deals store (storeId 'deals'), filled with 50,000 generated deals
		Ext.create('SalesPerf.store.Deals')
	},

	launch: function () {
		this.removeSplash()
	},

	onAppUpdate: function () {
		Ext.Msg.confirm('Application Update', 'This application has an update, reload?',
			function (choice) {
				if (choice === 'yes') {
					window.location.reload();
				}
			}
		);
	}
});
