/**
 * Global deals store (storeId 'deals'). Fills itself with generated data on creation.
 *
 * For the big-data view, create a separate instance with a larger count:
 *
 *     Ext.create('SalesPerf.store.Deals', { storeId: 'deals-big', dealCount: 100000 });
 */
Ext.define('SalesPerf.store.Deals', {
    extend: 'Ext.data.Store',
    alias: 'store.salesperf-deals',

    requires: [
        'SalesPerf.model.Deal',
        'SalesPerf.data.Generator',
        'SalesPerf.data.GeneratorProxy'
    ],

    storeId: 'deals',
    model: 'SalesPerf.model.Deal',

    // load()/fetch() regenerate the data (used by the phone list's pull-to-refresh)
    proxy: {
        type: 'salesperf-generator'
    },

    /**
     * @cfg {Number} dealCount
     * How many deals to generate when the store is created.
     */
    dealCount: 50000,

    constructor: function (config) {
        this.callParent([config]);
        this.loadDeals(this.dealCount);
    },

    /**
     * @property {Number} generateMs
     * How long the last Generator.generate() call took, in ms.
     */
    generateMs: 0,

    /**
     * @property {Number} loadedAt
     * performance.now() right after the last load finished (used to time the first paint).
     */
    loadedAt: 0,

    /**
     * Replaces the store contents with `count` freshly generated (deterministic) deals.
     * @param {Number} count
     * @return {Number} generation time in ms
     */
    loadDeals: function (count) {
        var start = performance.now(),
            data = SalesPerf.data.Generator.generate(count);

        this.dealCount = count;
        this.getProxy().setCount(count);
        this.generateMs = Math.round(performance.now() - start);
        this.loadData(data);
        this.loadedAt = performance.now();

        return this.generateMs;
    }
});
