/**
 * Keeps the KPI ViewModel in sync with the 'deals' store. Recomputes in one pass over the
 * visible (filtered) records, buffered so a dataset switch or a filter recalculates once.
 */
Ext.define('SalesPerf.view.desktop.KpiHeaderController', {
    extend: 'Ext.app.ViewController',
    alias: 'controller.salesperf-kpi-header',

    init: function () {
        var store = Ext.data.StoreManager.lookup('deals');

        this.store = store;

        // The store is global and outlives this view: keep a handle to remove the listeners.
        this.storeListeners = store.on({
            datachanged: 'onStoreChange',
            update: 'onStoreChange',
            filterchange: 'onStoreChange',
            buffer: 50,
            scope: this,
            destroyable: true
        });

        this.refreshKpis();
    },

    destroy: function () {
        Ext.destroy(this.storeListeners);
        this.callParent();
    },

    onStoreChange: function () {
        this.refreshKpis();
    },

    privates: {
        refreshKpis: function () {
            var records = this.store.getData().items,
                count = records.length,
                revenue = 0,
                attainment = 0,
                growth = 0,
                won = 0,
                data, i;

            for (i = 0; i < count; i++) {
                data = records[i].data;
                revenue += data.revenue;
                attainment += data.attainment;
                growth += data.growth;

                if (data.stage === 'Won') {
                    won++;
                }
            }

            this.getViewModel().set('kpi', {
                count: count,
                revenue: revenue,
                attainment: count ? attainment / count : 0,
                won: won,
                growth: count ? growth / count : 0
            });
        }
    }
});
