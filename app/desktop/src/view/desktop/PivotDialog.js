/**
 * Revenue pivot: regions on rows, products on columns, sum of revenue in the cells.
 *
 * The local matrix reads the global 'deals' store directly (store.getRange()), so it follows
 * the current dataset size and the grid's search filter, and recalculates when either changes.
 * It processes the records in jobs and shows a load mask with progress while it works.
 */
Ext.define('SalesPerf.view.desktop.PivotDialog', {
    extend: 'Ext.Dialog',
    xtype: 'salesperf-pivot-dialog',

    requires: [
        'Ext.pivot.Grid',
        'Ext.pivot.matrix.Local',
        'SalesPerf.view.desktop.PivotDialogController'
    ],

    controller: 'salesperf-pivot-dialog',

    cls: 'sp-pivot-dialog',
    title: 'Revenue by region × product',
    closable: true,
    maximizable: true,
    width: '90%',
    maxWidth: 1040,
    height: 420,
    layout: 'fit',

    items: [{
        xtype: 'pivotgrid',
        reference: 'pivot',
        emptyText: 'No deals match the current filter',
        matrix: {
            type: 'local',
            store: 'deals',
            rowGrandTotalsPosition: 'last',
            colGrandTotalsPosition: 'last',
            textGrandTotalTpl: 'Total',
            leftAxis: [{
                dataIndex: 'region',
                header: 'Region',
                width: 96
            }],
            topAxis: [{
                dataIndex: 'product'
            }],
            aggregate: [{
                dataIndex: 'revenue',
                // with a single measure only the grand-total column shows this header
                header: 'Total',
                aggregator: 'sum',
                align: 'right',
                // share the width; keep $000.0M readable on narrow windows
                flex: 1,
                column: {
                    minWidth: 100
                },
                renderer: 'renderMoney'
            }]
        }
    }],

    buttons: {
        ok: {
            text: 'Close',
            handler: 'onClose'
        }
    }
});
