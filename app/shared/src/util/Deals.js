/**
 * Shared, view-independent helpers over deal records, used by the desktop grid and the
 * phone list: cached search text, a search filter, and cached group revenue totals.
 */
Ext.define('SalesPerf.util.Deals', {
    singleton: true,

    /**
     * @property {Object} revenueCache group key -> total revenue. Cleared by
     * {@link #clearRevenueCache} whenever the deals data changes.
     * @private
     */
    revenueCache: {},

    /**
     * The real data store behind a grid or list. Once a list/grid is grouped, getStore()
     * returns an Ext.dataview.GroupStore wrapper (and keeps it after ungrouping); filters,
     * groupers and reloads must go to its source so every view of the 'deals' store
     * (KPI header, leaderboard) sees them. Same approach as the SDK's pullrefresh plugin.
     * @param {Ext.dataview.Abstract} view grid or list
     * @return {Ext.data.Store}
     */
    sourceStore: function (view) {
        var store = view.getStore();

        return store && store.isGroupStore ? store.getSource() : store;
    },

    /**
     * Lower-cased "rep country product", computed once per record (those fields aren't
     * editable, so the cached value never goes stale).
     * @param {Ext.data.Model} record
     * @return {String}
     */
    searchText: function (record) {
        var data = record.data;

        return record.spSearchText ||
            (record.spSearchText = (data.rep + '\n' + data.country + '\n' + data.product).toLowerCase());
    },

    /**
     * Applies (or clears, for an empty query) the search filter on a store.
     * Matches rep, country or product, case-insensitive.
     * @param {Ext.data.Store} store
     * @param {String} filterId
     * @param {String} query trimmed, lower-cased query
     */
    applySearch: function (store, filterId, query) {
        var me = this;

        if (!query) {
            store.removeFilter(filterId);

            return;
        }

        store.addFilter({
            id: filterId,
            filterFn: function (record) {
                return me.searchText(record).indexOf(query) !== -1;
            }
        });
    },

    /**
     * Normalizes a search field value.
     * @param {String} value
     * @return {String}
     */
    normalizeQuery: function (value) {
        return Ext.String.trim(value || '').toLowerCase();
    },

    /**
     * Total revenue of a group (group header template data: {name, children}).
     * Cached per group so scrolling past a header doesn't re-sum tens of thousands of records.
     * @param {Object} values
     * @return {Number}
     */
    groupRevenue: function (values) {
        var cache = this.revenueCache,
            records = values.children,
            total = 0,
            i;

        if (cache.hasOwnProperty(values.name)) {
            return cache[values.name];
        }

        for (i = 0; i < records.length; i++) {
            total += records[i].data.revenue;
        }

        return (cache[values.name] = total);
    },

    clearRevenueCache: function () {
        this.revenueCache = {};
    }
});
