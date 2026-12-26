# Chummer Web file and compatibility guide

[Open the English editor](https://chummer-web.millionskenken.org/?lang=en) · [Illustrated player guide](https://kenken-trpg.github.io/chummer-web/en/) · [English README](../README.en.md)

## Which file do I need?

| Destination | What to select | What to do with the result |
| --- | --- | --- |
| This app on another device | **Save JSON** | Open the file with **Load (JSON/.chum5/.xlsx)**. |
| Your whole roster | **Character list → Back up all characters** | Load the JSON, select the runners and confirm the import. |
| Desktop Chummer5a | **Export → Export .chum5** | Open the save in Chummer5a. If you receive a ZIP, extract it first. |
| Foundry VTT with shadowrun5e | **Export → Export FVTT** | Open **Chummer/Data Import** in the Actors directory. |
| A GM who wants to inspect the build | **Share link** | Send the complete URL privately. The recipient can keep a separate copy. |
| A printed or offline reference | **Sheet → Print / PDF** | Choose a printer or save a PDF from the print dialog. |
| A Cocofolia room | **Export → Cocofolia** | Paste the copied piece into the room. |
| A Udonarium table | **Export → Udonarium** | Drop the ZIP on the table intact. |
| The Japanese SR5 sheet template | **Export → Export .xlsx** | Open the workbook and review the fields. See [template limitations](../README.en.md#importing-and-exporting-the-character-sheet-template). |

![English Export menu](../frontend/public/manual/en/img/export.webp)

**Two files can both end in .json and serve different purposes.** Give your backup and your Foundry export distinct names, such as `Kite-backup.json` and `Kite-foundry.json`. Before an export, resolve pending equipment from spreadsheet imports. Those rows stay in the current browser until confirmed.

## Back up and restore

- **One runner.** Select the correct name. Open **Backup** to check the last JSON export and the number of edits since then. Download a fresh file and check your Downloads folder. The date records a download request, so check that the file actually arrived.
- **A campaign.** Select **Character list → Back up all characters**. Even filtered-out runners are included. Treat the file as private because it contains notes, settings and images. The backup excludes editing history, backup timestamps and unresolved equipment.
- **On the new device.** Use **Load (JSON/.chum5/.xlsx)**. For a bulk file, select the runners and choose **Import selected characters**. Same-name characters become additional copies. Open each imported sheet and compare it before clearing any old browser data.
- **An accidental edit.** Try **Undo** immediately. For an older change, check **Editing history and restore** in the original browser. Save your current state before restoring. A backup file is the recovery path after site data has been cleared.

The hosted service computes values and handles conversions. Your saved roster stays in the browser profile for that site. A self-hosted instance, the public site and a private browsing session each have separate storage.

## Chummer5a

### Desktop to web

1. Make a copy of your desktop save. Load the `.chum5` or `.chum5lz` file in the web editor. For a compressed file that fails to open, use Chummer5a to save an uncompressed copy.
2. Review the imported counts. Expand the equipment lists and look for items that moved or could not be resolved. Check the enabled books, custom settings and house rules against the desktop character.
3. Compare the two sheets. Check metatype and talent first, then attributes, skill groups, qualities, ware grades, armor, weapons and ammunition. A missing modifier can affect several pools. Use the **?** next to a value for its calculation.
4. For magical characters, check traditions, bonded foci, spirits and services. For riggers, check mounted weapons and drone software. For career characters, compare remaining karma and nuyen as well as current ratings.
5. Save JSON once the web version is correct. Keep the desktop original until you have tested the return trip.

### Web to desktop

Use **Export .chum5** for an uncompressed save or **Export .chum5 + settings** when you need the ruleset too. Read the export review before choosing **Export anyway**. Extract any supplied archive, make the settings available to the desktop app and open the save with **File → Open**.

The web app checks its own ability to read the exported `.chum5` or `.xlsx` back. Desktop Chummer5a can interpret the file differently. Item IDs can change. Some effects depend on improvements recorded in the save and can be inactive on desktop. The web app tracks a creation baseline for career costs, so two matching balances can have different histories.

**Life modules.** Keep the JSON backup and the bundled settings. A desktop save may supply final ratings without enough history to reconstruct the module choices or skill transfers. If the importer reports a career snapshot, use it for those recorded values. Avoid rebuilding the history by spending the same points again.

## Sharing

Create a duplicate, remove personal details and private notes, then choose **Share link** in the desired language. Anyone with the URL can read the snapshot. Its character data is compressed, not encrypted. Portraits are excluded. The URL fragment stays out of the page request, but opening the sheet sends the decoded character to the calculation service.

- As a reader, choose **Layout** or **Print / PDF**. **Add to my roster** assigns a fresh ID for your own copy. Edits to that copy do not change the sender’s character.
- As a sender, remember that later edits require a new link. Old copies cannot be revoked centrally. Link language takes precedence on opening without changing the reader’s stored preference.
- If a link breaks, check that the entire fragment beginning with `#c=` survived. The app warns above 8,000 characters. Send a PDF or a private JSON file if the chat client truncates long URLs. Leave the full link out of issue reports.

## Foundry VTT

1. Back up the web character. Use **Export → Export FVTT**. Read the omitted-items report before continuing.
2. In a world running **shadowrun5e**, open the Actors directory, select **Chummer/Data Import** and supply the FVTT JSON. This command expects Chummer export data. A desktop save, the web backup and a native Foundry Actor file have different structures.
3. Compare the resulting actor with the web sheet. Check item descriptions, armor, weapon damage and skill pools. Missing compendium entries can produce sparse items. Install the appropriate world compendiums before retrying if available.
4. Add A.I. programs separately. The export review flags known omissions without running Foundry itself.

The project’s [compatibility notes](exports.md) target Foundry v13 with shadowrun5e 0.34.5. A user also reported a successful import on v14 (14.369) with 0.37.9. Verify your own combination on a spare actor before replacing a campaign character.

## At the table

Cocofolia accepts one clipboard piece at a time. Copy spirits, drones and vehicles separately. Udonarium accepts an intact ZIP by drag and drop or ZIP import. Use **Udonarium (retinue)** for companion pieces. Both use BCDice ShadowRun5 commands. Test one attack and one resistance roll, then account for situational modifiers at the table.

For a problem report, include the browser, app version, build method, enabled books, destination software and the smallest fictional example that reproduces the issue. Never attach a real campaign backup or an unredacted share URL.
