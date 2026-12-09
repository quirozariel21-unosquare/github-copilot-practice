---
description: Guidelines for defining types in the model folder
applyTo: "src/model/**"
---

# Model type guidelines

- Define exported, serializable domain types in `src/model/Model.ts` using TypeScript.
- Preserve the existing exported names `menu_entry` and `order` unless the public contract and all import sites are updated together.
- Use 4-space indentation and semicolons consistently in model declarations.
- Keep `menu_entry` fields as `name`, `description`, and `imageUrl`, all using `string`.
- Keep `order` fields as `id`, `sender`, `status`, and `contents`.
- Use the literal status union `RECEIVED | DELIVERING | DELIVERED | CANCELED`; preserve the `CANCELED` spelling.
- Represent order contents as an array of objects containing a `name` string and a `quantity` number.
- Do not enforce runtime validation only in types: route boundaries must also validate required fields and positive quantities.
- type names must start with COOL_API