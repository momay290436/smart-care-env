# Project Rules
- Keep waste-log edit controls aligned with the `action:waste-record` permission; infectious aggregate rows remain admin-only because they use a separate record workflow.
- Keep manual daily meter-total corrections in a distinct override field so later meter entries cannot overwrite them.