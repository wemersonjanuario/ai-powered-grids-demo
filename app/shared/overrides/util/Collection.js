/**
 * Big-data fix for Ext JS 8.1 (copied from ext-core/src/util/Collection.js).
 *
 * The original refreshes an unfiltered child collection with
 * `items.push.apply(items, sourceItems)`, which passes every item as a function argument
 * and throws "Maximum call stack size exceeded" at ~250K records (seen when grouping the
 * 250K dataset). The only change here is copying the items in a loop instead.
 * Remove this override once the SDK no longer uses push.apply in onCollectionRefresh.
 */
Ext.define('SalesPerf.override.util.Collection', {
    override: 'Ext.util.Collection',

    onCollectionRefresh: function (source) {
        var me = this,
            map = {},
            indices = {},
            items = me.items,
            sourceItems = me.transformItems(source.items),
            filterFn = me.getFilterFn(),
            i, item, key, length, newLength;

        // Perform a non-destructive filter of the source's items array into the
        // *existing* items array because stores give away references to this
        // collection's items array.
        if (me.filtered && me.getAutoFilter()) {
            for (i = 0, newLength = 0, length = sourceItems.length; i < length; i++) {
                if (filterFn(sourceItems[i])) {
                    items[newLength++] = sourceItems[i];
                }
            }

            items.length = newLength;
        }
        else {
            // Changed: loop instead of items.push.apply(items, sourceItems)
            length = sourceItems.length;
            items.length = length;

            for (i = 0; i < length; i++) {
                items[i] = sourceItems[i];
            }
        }

        if (me.sorted) {
            me.sortData(items);
        }

        me.length = length = items.length;
        me.map = map;
        me.indices = indices;

        for (i = 0; i < length; ++i) {
            key = me.getKey(item = items[i]);
            map[key] = item;
            indices[key] = i;
        }

        ++me.generation;

        me.notify('refresh');
    }
});
