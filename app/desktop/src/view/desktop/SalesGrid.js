/**
 * Desktop deals grid bound to the global 'deals' store (50,000 rows, infinite rendering).
 *
 * Features: column filters, group-by toolbar, docked + per-group summaries, row editing
 * (double-click), row expander with a detail panel, and Excel / CSV export.
 *
 * `variableHeights` is on because the row expander makes expanded rows taller.
 */
Ext.define('SalesPerf.view.desktop.SalesGrid', {
    extend: 'Ext.grid.Grid',
    xtype: 'salesperf-sales-grid',

    requires: [
        'SalesPerf.util.Format',
        'SalesPerf.util.Deals',
        'Ext.Toolbar',
        'Ext.LoadMask',
        'Ext.SegmentedButton',
        'Ext.SplitButton',
        'Ext.menu.Menu',
        'Ext.field.Search',
        'Ext.field.ComboBox',
        'Ext.field.Number',
        'Ext.field.Date',
        'Ext.grid.column.Number',
        'Ext.grid.column.Date',
        'Ext.grid.cell.Widget',
        'Ext.grid.selection.Model',
        'Ext.grid.filters.Plugin',
        'Ext.grid.plugin.Summary',
        'Ext.grid.SummaryRow',
        'Ext.grid.rowedit.Plugin',
        'Ext.grid.plugin.RowExpander',
        'Ext.grid.plugin.Exporter',
        'Ext.exporter.excel.Xlsx',
        'Ext.exporter.text.CSV',
        'Ext.data.summary.Sum',
        'Ext.data.summary.Average',
        'SalesPerf.view.desktop.SalesGridController',
        'SalesPerf.view.desktop.PivotDialog',
        'SalesPerf.view.desktop.AttainmentProgress',
        'SalesPerf.view.desktop.TrendSparkline',
        'SalesPerf.view.desktop.DealRowBody'
    ],

    controller: 'salesperf-sales-grid',

    cls: 'sp-sales-grid',
    store: 'deals',

    columnLines: false,
    rowLines: true,
    variableHeights: true,
    emptyText: 'No deals match your search.',

    selectable: {
        rows: true,
        checkbox: true
    },

    plugins: {
        gridfilters: true,
        gridsummaryrow: true,
        rowedit: {
            autoConfirm: false
        },
        rowexpander: true,
        gridexporter: true
    },

    // Group header: name · deal count · total revenue (SalesPerf.util.Deals.groupRevenue)
    groupHeader: {
        tpl: [
            '{html}',
            '<span class="sp-group-meta">',
            '{count:number("0,000")} deals · {[this.revenue(values)]}',
            '</span>',
            {
                revenue: function (values) {
                    return SalesPerf.util.Format.money(
                        SalesPerf.util.Deals.groupRevenue(values), true);
                }
            }
        ]
    },

    // Same summaries as the docked row, per group
    groupFooter: {
        xtype: 'gridsummaryrow'
    },

    itemConfig: {
        // Row expander body: country, probability and a larger trend (filled from the record)
        body: {
            xtype: 'salesperf-deal-rowbody'
        }
    },

    items: [{
        xtype: 'toolbar',
        docked: 'top',
        cls: 'sp-grid-toolbar',
        items: [{
            xtype: 'searchfield',
            reference: 'searchField',
            placeholder: 'Search rep, country or product',
            ariaLabel: 'Search deals by rep, country or product',
            width: 280,
            listeners: {
                change: {
                    fn: 'onSearchChange',
                    buffer: 300
                }
            }
        }, {
            xtype: 'component',
            cls: 'sp-toolbar-label',
            html: 'Group by:'
        }, {
            xtype: 'segmentedbutton',
            reference: 'groupBy',
            value: 'none',
            items: [
                { text: 'None', value: 'none' },
                { text: 'Region', value: 'region' },
                { text: 'Product', value: 'product' },
                { text: 'Stage', value: 'stage' }
            ],
            listeners: {
                change: 'onGroupByChange'
            }
        }, '->', {
            xtype: 'component',
            reference: 'datasetStatus',
            cls: 'sp-dataset-status'
        }, {
            xtype: 'button',
            text: 'Pivot by region × product',
            iconCls: 'x-fa fa-table',
            handler: 'onOpenPivot'
        }, {
            xtype: 'button',
            reference: 'datasetButton',
            text: 'Dataset: 50K',
            iconCls: 'x-fa fa-database',
            menu: {
                // no icons in this menu: don't reserve the icon column (Fluent menus align left)
                indented: false,
                defaults: {
                    handler: 'onDatasetSelect'
                },
                items: [
                    { text: '50K rows', count: 50000 },
                    { text: '100K rows', count: 100000 },
                    { text: '250K rows', count: 250000 }
                ]
            }
        }, {
            xtype: 'splitbutton',
            ui: 'action',
            text: 'Export',
            iconCls: 'x-fa fa-file-export',
            handler: 'onExportExcel',
            menu: {
                items: [{
                    text: 'Excel (.xlsx)',
                    iconCls: 'x-fa fa-file-excel',
                    handler: 'onExportExcel'
                }, {
                    text: 'CSV (.csv)',
                    iconCls: 'x-fa fa-file-csv',
                    handler: 'onExportCsv'
                }]
            }
        }]
    }],

    columns: [{
        text: 'Rep',
        dataIndex: 'rep',
        flex: 1,
        minWidth: 220,
        renderer: 'renderRep',
        cell: { encodeHtml: false },
        filter: 'string'
    }, {
        text: 'Region',
        dataIndex: 'region',
        width: 110,
        filter: 'list'
    }, {
        text: 'Product',
        dataIndex: 'product',
        width: 150,
        filter: 'list'
    }, {
        text: 'Stage',
        dataIndex: 'stage',
        width: 150,
        renderer: 'renderStage',
        cell: { encodeHtml: false },
        filter: 'list',
        editable: true,
        editor: {
            xtype: 'combobox',
            queryMode: 'local',
            forceSelection: true,
            editable: false,
            store: ['Prospect', 'Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost']
        }
    }, {
        xtype: 'numbercolumn',
        text: 'Revenue',
        dataIndex: 'revenue',
        width: 130,
        align: 'right',
        renderer: 'renderMoney',
        filter: 'number',
        summary: 'sum',
        summaryRenderer: 'renderMoney',
        editable: true,
        editor: {
            xtype: 'numberfield',
            minValue: 0,
            decimals: 0,
            required: true
        }
    }, {
        xtype: 'numbercolumn',
        text: 'Target',
        dataIndex: 'target',
        width: 130,
        align: 'right',
        renderer: 'renderMoney',
        summary: 'sum',
        summaryRenderer: 'renderMoney',
        editable: true,
        editor: {
            xtype: 'numberfield',
            minValue: 1,
            decimals: 0,
            required: true
        }
    }, {
        text: 'Quota attainment',
        dataIndex: 'attainment',
        width: 180,
        summary: 'average',
        summaryRenderer: 'renderPercent',
        cell: {
            xtype: 'widgetcell',
            widget: {
                xtype: 'salesperf-attainment-progress'
            }
        }
    }, {
        xtype: 'numbercolumn',
        text: 'Growth',
        dataIndex: 'growth',
        width: 130,
        align: 'right',
        renderer: 'renderGrowth',
        cell: { encodeHtml: false },
        summary: 'average',
        summaryRenderer: 'renderGrowth'
    }, {
        text: 'Trend',
        dataIndex: 'trend',
        width: 140,
        sortable: false,
        ignoreExport: true,
        cell: {
            xtype: 'widgetcell',
            forceWidth: true,
            widget: {
                xtype: 'salesperf-trend-sparkline'
            }
        }
    }, {
        xtype: 'datecolumn',
        text: 'Close date',
        dataIndex: 'closeDate',
        width: 140,
        format: 'M j, Y',
        filter: 'date',
        editable: true,
        editor: {
            xtype: 'datefield',
            dateFormat: 'M j, Y',
            required: true
        }
    }]
});
