/**
 * Memory proxy that generates fresh deals on every read, so store.load() / store.fetch()
 * (used by the phone list's pullrefresh plugin) work without a backend.
 * The generated array is only held for the duration of the read.
 */
Ext.define('SalesPerf.data.GeneratorProxy', {
    extend: 'Ext.data.proxy.Memory',
    alias: 'proxy.salesperf-generator',

    requires: ['SalesPerf.data.Generator'],

    config: {
        /**
         * @cfg {Number} count
         * How many deals a read generates.
         */
        count: 50000
    },

    read: function (operation) {
        this.setData(SalesPerf.data.Generator.generate(this.getCount()));
        this.callParent([operation]);
        this.setData(null);
    }
});
