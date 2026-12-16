---
description: Review the current changes against CLAUDE.md (Ext JS 8.1 Modern rules)
---

Review the uncommitted changes in this project (`git diff`) as a senior Ext JS engineer.

Check, in this order, and cite file:line for every finding:

1. **Toolkit**: any Classic-only class, xtype, config or plugin? (CLAUDE.md §9)
2. **Existence**: every config, xtype and plugin alias used exists in Ext JS 8.1 Modern — verify in `node_modules/@sencha/*/src`.
3. **requires**: every class used declaratively is listed in `requires`; every Ext JS package used is both installed (`@sencha/ext-<pkg>`) and listed in `app.json` `requires`.
4. **Performance**: renderers doing heavy work, widgets on unbounded lists, non-infinite lists over large stores.
5. **Theme**: hard-coded colors or inline styles instead of `--sp-*` tokens; dark mode broken?
6. **MVVM**: logic in views that belongs in the ViewController; `Ext.getCmp` / global queries.
7. **Accessibility**: color-only signals, missing aria/labels, touch targets < 44px on phone.

Output a short table: severity (high/med/low) · file:line · problem · fix.
Do NOT edit files. Ask me which findings to fix.
