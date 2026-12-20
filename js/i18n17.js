/* i18n17.js - versie 2.10.0: teksten voor de momenten-carrousel op Home, de plantinstellingen (wijzigen, herstellen) en de blokkade van bedrijfsmailadressen (NL, EN, DE, FR, ES).
   Geen aanhalingstekens rond knopnamen (de Tekstcontrole zoekt die op); lange teksten eindigen op een leesteken; {placeholders} in alle talen gelijk. */
(function () {
  // [sleutel, nl, en, de, fr, es]
  const R = [
    // ---- Home: komende zaai- en plantmomenten (carrousel)
    ['pm.add.aria', 'Nog een moment plannen', 'Plan another moment', 'Noch einen Termin planen', 'Planifier un autre moment', 'Planificar otro momento'],
    ['pm.prev.aria', 'Vorige momenten', 'Previous moments', 'Vorherige Termine', 'Moments précédents', 'Momentos anteriores'],
    ['pm.next.aria', 'Volgende momenten', 'Next moments', 'Nächste Termine', 'Moments suivants', 'Próximos momentos'],
    ['pm.late', '{n} dagen te laat', '{n} days late', '{n} Tage zu spät', '{n} jours de retard', '{n} días de retraso'],
    ['pm.late1', '1 dag te laat', '1 day late', '1 Tag zu spät', '1 jour de retard', '1 día de retraso'],
    ['pm.until', 'Nog t/m {d}', 'Until {d}', 'Noch bis {d}', 'Encore jusqu’au {d}', 'Hasta el {d}'],
    ['pm.go.indoor', 'Nu voorzaaien', 'Pre-sow now', 'Jetzt vorziehen', 'Semer à l’abri', 'Sembrar dentro'],
    ['pm.go.direct', 'Nu zaaien', 'Sow now', 'Jetzt säen', 'Semer maintenant', 'Sembrar ahora'],
    ['pm.go.plant', 'Nu planten', 'Plant now', 'Jetzt pflanzen', 'Planter maintenant', 'Plantar ahora'],
    ['pm.more.aria', 'Meer opties voor {crop}', 'More options for {crop}', 'Weitere Optionen für {crop}', 'Plus d’options pour {crop}', 'Más opciones para {crop}'],
    ['pm.del.ask', 'Dit moment uit je plan verwijderen?', 'Remove this moment from your plan?', 'Diesen Termin aus deinem Plan entfernen?', 'Retirer ce moment de ton plan ?', '¿Quitar este momento de tu plan?'],
    ['pm.del.ok', 'Verwijderen', 'Remove', 'Entfernen', 'Retirer', 'Quitar'],
    // ---- plantinstellingen
    ['ps.btn', 'Instellingen', 'Settings', 'Einstellungen', 'Réglages', 'Ajustes'],
    ['ps.btn.aria', 'Instellingen van {name}', 'Settings for {name}', 'Einstellungen für {name}', 'Réglages de {name}', 'Ajustes de {name}'],
    ['ps.title', 'Instellingen: {name}', 'Settings: {name}', 'Einstellungen: {name}', 'Réglages : {name}', 'Ajustes: {name}'],
    ['ps.intro', 'Pas je plantvriendje aan. Elke wijziging kun je hierna weer ongedaan maken.', 'Adjust your plant friend. You can undo every change afterwards.', 'Passe deinen Pflanzenfreund an. Jede Änderung kannst du danach rückgängig machen.', 'Modifie ton ami-plante. Tu pourras annuler chaque modification ensuite.', 'Ajusta tu amigo-planta. Después puedes deshacer cada cambio.'],
    ['ps.name', 'Naam', 'Name', 'Name', 'Nom', 'Nombre'],
    ['ps.method', 'Methode', 'Method', 'Methode', 'Méthode', 'Método'],
    ['ps.m.indoor', 'Binnen voorzaaien', 'Pre-sow indoors', 'Drinnen vorziehen', 'Semis à l’abri', 'Siembra previa dentro'],
    ['ps.m.direct', 'Direct buiten zaaien', 'Sow directly outdoors', 'Direkt draußen säen', 'Semis direct dehors', 'Siembra directa fuera'],
    ['ps.method.warn', 'Bij direct zaaien horen verspenen en afharden niet. Stappen die je al afrondde blijven staan.', 'With direct sowing, pricking out and hardening off do not apply. Steps you already finished stay as they are.', 'Beim Direktsaat entfallen Pikieren und Abhärten. Bereits erledigte Schritte bleiben bestehen.', 'En semis direct, le repiquage et l’endurcissement ne s’appliquent pas. Les étapes déjà terminées restent.', 'Con siembra directa no hay trasplante a maceta ni endurecimiento. Los pasos ya terminados se mantienen.'],
    ['ps.start', 'Gezaaid op', 'Sown on', 'Gesät am', 'Semé le', 'Sembrado el'],
    ['ps.start.hint', 'Ligt de datum in de toekomst, dan wordt zaaien een taak op die dag. De volgende stappen schuiven mee.', 'If the date is in the future, sowing becomes a task on that day. The next steps move along.', 'Liegt das Datum in der Zukunft, wird das Säen an diesem Tag zur Aufgabe. Die nächsten Schritte verschieben sich mit.', 'Si la date est dans le futur, le semis devient une tâche ce jour-là. Les étapes suivantes se décalent.', 'Si la fecha está en el futuro, sembrar pasa a ser una tarea ese día. Los pasos siguientes se desplazan.'],
    ['ps.steps', 'Datums van afgeronde stappen', 'Dates of finished steps', 'Daten erledigter Schritte', 'Dates des étapes terminées', 'Fechas de los pasos terminados'],
    ['ps.steps.none', 'Nog geen stappen afgerond.', 'No steps finished yet.', 'Noch keine Schritte erledigt.', 'Aucune étape terminée pour l’instant.', 'Todavía no hay pasos terminados.'],
    ['ps.photo.keep', 'Logboek-items met een foto blijven op hun oorspronkelijke datum staan.', 'Logbook entries with a photo stay on their original date.', 'Logbuch-Einträge mit Foto bleiben auf ihrem ursprünglichen Datum.', 'Les entrées du journal avec photo gardent leur date d’origine.', 'Las entradas del diario con foto mantienen su fecha original.'],
    ['ps.st.sow', 'Zaaien', 'Sowing', 'Säen', 'Semis', 'Siembra'],
    ['ps.st.germ', 'Kiemen', 'Germination', 'Keimen', 'Germination', 'Germinación'],
    ['ps.st.prick', 'Verspenen', 'Pricking out', 'Pikieren', 'Repiquage', 'Trasplante a maceta'],
    ['ps.st.harden', 'Afharden', 'Hardening off', 'Abhärten', 'Endurcissement', 'Endurecimiento'],
    ['ps.st.transplant', 'Uitplanten', 'Planting out', 'Auspflanzen', 'Plantation', 'Trasplante'],
    ['ps.st.stake', 'Opbinden', 'Staking', 'Aufbinden', 'Tuteurage', 'Entutorado'],
    ['ps.st.harvest', 'Oogst', 'Harvest', 'Ernte', 'Récolte', 'Cosecha'],
    ['ps.save', 'Opslaan', 'Save', 'Speichern', 'Enregistrer', 'Guardar'],
    ['ps.nochange', 'Er is niets gewijzigd.', 'Nothing was changed.', 'Es wurde nichts geändert.', 'Rien n’a été modifié.', 'No se cambió nada.'],
    ['ps.saved', 'Opgeslagen. Je kunt dit ongedaan maken via Instellingen.', 'Saved. You can undo this in Settings.', 'Gespeichert. Du kannst das unter Einstellungen rückgängig machen.', 'Enregistré. Tu peux annuler dans Réglages.', 'Guardado. Puedes deshacerlo en Ajustes.'],
    ['ps.err.name', 'Geef je plant een naam.', 'Give your plant a name.', 'Gib deiner Pflanze einen Namen.', 'Donne un nom à ta plante.', 'Ponle un nombre a tu planta.'],
    ['ps.err.start.bad', 'Kies een geldige startdatum.', 'Pick a valid start date.', 'Wähle ein gültiges Startdatum.', 'Choisis une date de début valide.', 'Elige una fecha de inicio válida.'],
    ['ps.err.start', 'De startdatum mag niet na de eerste afgeronde stap liggen ({d}). Pas die stap eerst aan.', 'The start date cannot be after the first finished step ({d}). Change that step first.', 'Das Startdatum darf nicht nach dem ersten erledigten Schritt liegen ({d}). Ändere diesen Schritt zuerst.', 'La date de début ne peut pas être après la première étape terminée ({d}). Modifie d’abord cette étape.', 'La fecha de inicio no puede ser posterior al primer paso terminado ({d}). Cambia antes ese paso.'],
    ['ps.err.step', '{step}: kies een datum tussen de startdatum en vandaag.', '{step}: pick a date between the start date and today.', '{step}: Wähle ein Datum zwischen Startdatum und heute.', '{step} : choisis une date entre la date de début et aujourd’hui.', '{step}: elige una fecha entre la fecha de inicio y hoy.'],
    ['ps.err.save', 'Opslaan is niet gelukt. Er is niets gewijzigd.', 'Saving failed. Nothing was changed.', 'Speichern ist fehlgeschlagen. Es wurde nichts geändert.', 'L’enregistrement a échoué. Rien n’a été modifié.', 'No se pudo guardar. No se cambió nada.'],
    ['ps.err.partial', 'Opslaan lukte maar half en is teruggezet. Probeer het opnieuw.', 'Saving only half worked and was rolled back. Try again.', 'Das Speichern gelang nur teilweise und wurde zurückgesetzt. Versuche es erneut.', 'L’enregistrement n’a fonctionné qu’à moitié et a été annulé. Réessaie.', 'Guardar solo funcionó a medias y se revirtió. Inténtalo de nuevo.'],
    ['ps.actions', 'Acties', 'Actions', 'Aktionen', 'Actions', 'Acciones'],
    ['ps.finish', 'Plant afronden', 'Finish plant', 'Pflanze abschließen', 'Terminer la plante', 'Terminar la planta'],
    ['ps.reopen', 'Plant heropenen', 'Reopen plant', 'Pflanze wieder öffnen', 'Rouvrir la plante', 'Reabrir la planta'],
    ['ps.delete', 'Plant verwijderen', 'Delete plant', 'Pflanze löschen', 'Supprimer la plante', 'Eliminar la planta'],
    ['ps.delete.hint', 'Een verwijderde plant kun je 60 dagen herstellen op dit apparaat.', 'You can restore a deleted plant for 60 days on this device.', 'Eine gelöschte Pflanze kannst du 60 Tage lang auf diesem Gerät wiederherstellen.', 'Tu peux restaurer une plante supprimée pendant 60 jours sur cet appareil.', 'Puedes restaurar una planta eliminada durante 60 días en este dispositivo.'],
    ['ps.restore', 'Herstellen', 'Restore', 'Wiederherstellen', 'Restaurer', 'Restaurar'],
    ['ps.undo', 'Laatste wijziging ongedaan maken', 'Undo last change', 'Letzte Änderung rückgängig machen', 'Annuler la dernière modification', 'Deshacer el último cambio'],
    ['ps.undo.sub', 'Gewijzigd op {when}', 'Changed on {when}', 'Geändert am {when}', 'Modifié le {when}', 'Cambiado el {when}'],
    ['ps.undone', 'Teruggezet.', 'Restored.', 'Zurückgesetzt.', 'Rétabli.', 'Restaurado.'],
    ['ps.undone.skip', 'Teruggezet. {n} onderdelen waren intussen weer gewijzigd en zijn zo gelaten.', 'Restored. {n} items had changed again in the meantime and were left as they are.', 'Zurückgesetzt. {n} Elemente waren inzwischen erneut geändert und wurden so belassen.', 'Rétabli. {n} éléments avaient encore changé entre-temps et ont été laissés tels quels.', 'Restaurado. {n} elementos habían cambiado de nuevo y se dejaron como están.'],
    ['ps.undo.none', 'Er is nog niets om ongedaan te maken.', 'There is nothing to undo yet.', 'Es gibt noch nichts rückgängig zu machen.', 'Il n’y a encore rien à annuler.', 'Todavía no hay nada que deshacer.'],
    ['ps.trash', 'Verwijderde planten ({n})', 'Deleted plants ({n})', 'Gelöschte Pflanzen ({n})', 'Plantes supprimées ({n})', 'Plantas eliminadas ({n})'],
    ['ps.trash.title', 'Verwijderde planten', 'Deleted plants', 'Gelöschte Pflanzen', 'Plantes supprimées', 'Plantas eliminadas'],
    ['ps.trash.intro', 'Planten die je op dit apparaat verwijderde. Je kunt ze 60 dagen herstellen. Foto’s komen alleen terug als ze nog in je opslag staan.', 'Plants you deleted on this device. You can restore them for 60 days. Photos only come back if they are still in your storage.', 'Pflanzen, die du auf diesem Gerät gelöscht hast. Du kannst sie 60 Tage lang wiederherstellen. Fotos kommen nur zurück, wenn sie noch in deinem Speicher liegen.', 'Plantes que tu as supprimées sur cet appareil. Tu peux les restaurer pendant 60 jours. Les photos ne reviennent que si elles sont encore dans ton stockage.', 'Plantas que eliminaste en este dispositivo. Puedes restaurarlas durante 60 días. Las fotos solo vuelven si siguen en tu almacenamiento.'],
    ['ps.trash.empty', 'Geen verwijderde planten.', 'No deleted plants.', 'Keine gelöschten Pflanzen.', 'Aucune plante supprimée.', 'No hay plantas eliminadas.'],
    ['ps.trash.meta', '{crop} · verwijderd op {when} · {n} logboek-items', '{crop} · deleted on {when} · {n} logbook entries', '{crop} · gelöscht am {when} · {n} Logbuch-Einträge', '{crop} · supprimée le {when} · {n} entrées du journal', '{crop} · eliminada el {when} · {n} entradas del diario'],
    ['ps.trash.wipe', 'Wissen', 'Remove', 'Entfernen', 'Effacer', 'Borrar'],
    ['ps.trash.wipe.ask', 'Deze plant definitief uit de prullenbak halen? Dit kan niet ongedaan worden gemaakt.', 'Remove this plant from the bin for good? This cannot be undone.', 'Diese Pflanze endgültig aus dem Papierkorb entfernen? Das lässt sich nicht rückgängig machen.', 'Retirer définitivement cette plante de la corbeille ? Cette action est irréversible.', '¿Quitar esta planta de la papelera para siempre? No se puede deshacer.'],
    ['ps.trash.restored', '{name} is hersteld.', '{name} was restored.', '{name} wurde wiederhergestellt.', '{name} a été restaurée.', '{name} se ha restaurado.'],
    ['ps.trash.fail', 'Herstellen is niet gelukt.', 'Restoring failed.', 'Wiederherstellen ist fehlgeschlagen.', 'La restauration a échoué.', 'No se pudo restaurar.'],
    ['ps.trash.saved', '{name} is verwijderd. Herstellen kan via Mijn tuin.', '{name} was deleted. You can restore it from My garden.', '{name} wurde gelöscht. Du kannst es unter Mein Garten wiederherstellen.', '{name} a été supprimée. Tu peux la restaurer depuis Mon jardin.', '{name} se eliminó. Puedes restaurarla desde Mi huerto.'],
    ['ps.garden.trash', 'Verwijderde planten herstellen ({n})', 'Restore deleted plants ({n})', 'Gelöschte Pflanzen wiederherstellen ({n})', 'Restaurer les plantes supprimées ({n})', 'Restaurar plantas eliminadas ({n})'],
    // ---- bedrijfsmailadressen
    ['mg.blocked', 'Registreren met een bedrijfsaccount is niet toegestaan. Gebruik een ander e-mailadres.', 'Not allowed to register with a company account, please use another email address.', 'Die Registrierung mit einem Firmenkonto ist nicht erlaubt. Bitte verwende eine andere E-Mail-Adresse.', 'Il n’est pas permis de s’inscrire avec un compte d’entreprise, utilise une autre adresse e-mail.', 'No se permite registrarse con una cuenta de empresa, usa otra dirección de correo.']
  ];
  const nl = {}, en = {}; R.forEach((r) => { nl[r[0]] = r[1]; en[r[0]] = r[2]; }); if (MV.i18n.extend) MV.i18n.extend(nl, en);
  const rows = R.map((r) => [r[0], r[3], r[4], r[5]]);
  if (typeof MV.i18n.addRows === 'function') MV.i18n.addRows(rows); else rows.forEach((r) => { ['de', 'fr', 'es'].forEach((l, i) => { (MV.i18n.DEF[l] = MV.i18n.DEF[l] || {})[r[0]] = r[i + 1]; }); });
  MV.i18n17 = { keys: R.map((r) => r[0]) };
})();
