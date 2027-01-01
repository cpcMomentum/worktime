<template>
    <div class="settings-view">
        <div class="view-header">
            <h2>{{ t('worktime', 'Verwaltung') }}</h2>
        </div>

        <NcLoadingIcon v-if="loading" :size="44" />

        <div v-else class="settings-layout">
            <SettingsNav :groups="navGroups" :active="activeSection" @select="setActiveSection" />

            <div class="settings-content">

            <SettingsCard v-if="canManageEmployees"
                v-show="activeSection === 'sec-mitarbeiter'"
                id="sec-mitarbeiter" :name="t('worktime', 'Mitarbeiter')">
                <div class="section-header-actions">
                    <NcButton variant="primary" @click="openNewEmployeeForm">
                        <template #icon>
                            <Plus :size="20" />
                        </template>
                        {{ t('worktime', 'Neuer Mitarbeiter') }}
                    </NcButton>
                </div>

                <EmployeeList
                    :employees="employees"
                    @correct="startCorrection"
                    @edit="editEmployee"
                    @rest="handleSetResting"
                    @reactivate="handleReactivate" />

                <EmployeeForm v-if="showEmployeeForm"
                    :employee="editingEmployee"
                    :default-federal-state="settings.default_federal_state || 'BY'"
                    @saved="onEmployeeSaved"
                    @schedule-updated="onScheduleUpdated"
                    @balance-start-updated="onBalanceStartUpdated"
                    @cancel="closeEmployeeForm" />
            </SettingsCard>

            <SettingsCard v-if="canManageEmployees"
                v-show="activeSection === 'sec-abteilungen'"
                id="sec-abteilungen" :name="t('worktime', 'Abteilungen')">
                <div class="section-header-actions">
                    <NcButton variant="primary" @click="openNewDepartmentForm">
                        <template #icon>
                            <Plus :size="20" />
                        </template>
                        {{ t('worktime', 'Neue Abteilung') }}
                    </NcButton>
                </div>

                <DepartmentList
                    :departments="allDepartments"
                    @edit="editDepartment"
                    @delete="handleDeleteDepartment" />

                <DepartmentForm v-if="showDepartmentForm"
                    :department="editingDepartment"
                    @saved="onDepartmentSaved"
                    @cancel="closeDepartmentForm" />
            </SettingsCard>

            <SettingsCard v-if="canManageProjects"
                v-show="activeSection === 'sec-projekte'"
                id="sec-projekte" :name="t('worktime', 'Projekte')">
                <div class="section-header-actions">
                    <NcButton variant="primary" @click="openNewProjectForm">
                        <template #icon>
                            <Plus :size="20" />
                        </template>
                        {{ t('worktime', 'Neues Projekt') }}
                    </NcButton>
                </div>

                <ProjectList
                    :projects="allProjects"
                    @edit="editProject"
                    @delete="handleDeleteProject" />

                <ProjectForm v-if="showProjectForm"
                    :project="editingProject"
                    @saved="onProjectSaved"
                    @cancel="closeProjectForm" />
            </SettingsCard>

            <SettingsCard v-if="canManageSettings"
                v-show="activeSection === 'sec-berechtigungen'"
                id="sec-berechtigungen" :name="t('worktime', 'Berechtigungen')">
                <div class="form-group">
                    <label for="hrManagers">{{ t('worktime', 'HR-Manager') }} <InfoIcon>{{ t('worktime', 'Admin: Volle Rechte (automatisch). HR-Manager: Mitarbeiter verwalten und Anträge genehmigen (manuell zuweisen). Vorgesetzter: Genehmigt Zeiten seines Teams (automatisch). Mitarbeiter: Eigene Zeiten erfassen (automatisch).') }}</InfoIcon></label>
                    <NcSelect label-outside
                        input-id="hrManagers"
                        v-model="selectedHrManagers"
                        :options="principalOptions"
                        :multiple="true"
                        keep-open
                        :placeholder="t('worktime', 'Benutzer oder Gruppen auswählen')"
                        label="label"
                        @update:model-value="saveHrManagers">
                        <template #option="{ label, sublabel, type }">
                            <div class="principal-option">
                                <AccountGroup v-if="type === 'group'" :size="20" />
                                <Account v-else :size="20" />
                                <span class="principal-label">{{ label }}</span>
                                <span class="principal-sublabel">{{ sublabel }}</span>
                            </div>
                        </template>
                    </NcSelect>
                </div>
            </SettingsCard>

            <SettingsCard v-if="canManageSettings"
                v-show="activeSection === 'sec-firmendaten'"
                id="sec-firmendaten" :name="t('worktime', 'Firmendaten')"
                :description="t('worktime', 'Stammdaten und Standardwerte, die für neue Mitarbeiter vorausgewählt werden.')">
                <div class="form-group">
                    <label for="companyName">{{ t('worktime', 'Firmenname') }}</label>
                    <input id="companyName"
                        v-model="settings.company_name"
                        type="text"
                        class="input-field"
                        @change="saveSetting('company_name')">
                </div>
                <div class="form-group">
                    <label for="defaultState">{{ t('worktime', 'Standard-Bundesland') }} <InfoIcon>{{ t('worktime', 'Neue Mitarbeiter bekommen dieses Bundesland automatisch zugewiesen. Jeder Mitarbeiter kann ein eigenes Bundesland haben — das bestimmt, welche Feiertage für ihn gelten.') }}</InfoIcon></label>
                    <NcSelect label-outside input-id="defaultState"
                        v-model="selectedFederalState"
                        :options="federalStateOptions"
                        @update:model-value="saveSetting('default_federal_state')" />
                </div>
                <div class="form-group">
                    <label for="timezone">{{ t('worktime', 'Zeitzone') }} <InfoIcon>{{ t('worktime', 'Gilt für alle, deren Zeitzone Nextcloud nicht kennt, etwa nach Anmeldung per SSO oder nur über die App. Sie bestimmt die Uhrzeit der Stempeluhr und welcher Tag „heute“ ist. Die Zeitzone aus den persönlichen Nextcloud-Einstellungen hat immer Vorrang.') }}</InfoIcon></label>
                    <NcSelect label-outside input-id="timezone"
                        v-model="selectedTimezone"
                        :options="timezoneOptions"
                        :clearable="false"
                        @update:model-value="saveSetting('timezone')" />
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="weeklyHours">{{ t('worktime', 'Standard-Wochenstunden') }} <InfoIcon>{{ t('worktime', 'Neue Mitarbeiter bekommen diese Wochenstunden voreingestellt. Sie können im Mitarbeiterprofil individuell angepasst werden.') }}</InfoIcon></label>
                        <input id="weeklyHours"
                            v-model.number="settings.default_weekly_hours"
                            type="number"
                            min="1"
                            max="168"
                            step="0.25"
                            class="input-field input-small"
                            @change="saveSetting('default_weekly_hours')">
                    </div>
                    <div class="form-group">
                        <label for="defaultWorkingDays">{{ t('worktime', 'Arbeitstage der Standardwoche') }} <InfoIcon>{{ t('worktime', 'Auf so viele Arbeitstage pro Woche beziehen sich Standard-Wochenstunden und Standard-Urlaubstage. Üblich sind 5, bei einer Sechs-Tage-Woche 6.') }}</InfoIcon></label>
                        <input id="defaultWorkingDays"
                            v-model.number="settings.default_working_days"
                            type="number"
                            min="1"
                            max="7"
                            class="input-field input-small"
                            @change="saveSetting('default_working_days')">
                    </div>
                    <div class="form-group">
                        <label for="vacationDays">{{ t('worktime', 'Standard-Urlaubstage') }} <InfoIcon>{{ t('worktime', 'Urlaubsanspruch bei voller Standardwoche. Bei neuen Mitarbeitern rechnet WorkTime ihn auf deren Arbeitstage um und rundet auf: 22 Tage bei 5 Arbeitstagen ergeben 18 Tage bei 4. Der Vorschlag lässt sich im Mitarbeiterprofil ändern.') }}</InfoIcon></label>
                        <input id="vacationDays"
                            v-model.number="settings.default_vacation_days"
                            type="number"
                            min="0"
                            max="365"
                            class="input-field input-small"
                            @change="saveSetting('default_vacation_days')">
                    </div>
                </div>
                <div class="form-group">
                    <NcCheckboxRadioSwitch v-model="settings.vacation_burlg"
                        @update:model-value="saveSettingBool('vacation_burlg')">
                        {{ t('worktime', 'Teilurlaub nach Bundesurlaubsgesetz') }} <InfoIcon>{{ t('worktime', 'Eintritt, Austritt und Wartezeit werden nach § 4 und § 5 BUrlG berechnet: Zwölftel je vollem Monat, voller Anspruch nach der Wartezeit. Aus: Eintritt und Austritt werden nur nach Arbeitstagen bis zum Austrittsdatum gerechnet, zum Beispiel für den Einsatz außerhalb Deutschlands.') }} {{ vacationRulesHint }}</InfoIcon>
                    </NcCheckboxRadioSwitch>
                </div>
                <div class="form-group">
                    <label class="special-day-label">
                        {{ t('worktime', 'Rundung von Teilurlaub') }} <InfoIcon>{{ t('worktime', 'Gilt für Eintritt, Austritt und Wechsel des Arbeitszeitprofils im Jahr. Immer aufrunden liegt nie unter dem gesetzlichen Mindestanspruch.') }} {{ vacationRulesHint }}</InfoIcon>
                    </label>
                    <div class="special-day-options">
                        <NcCheckboxRadioSwitch v-model="settings.vacation_rounding"
                            value="up" name="vacation-rounding" type="radio"
                            @update:model-value="saveSetting('vacation_rounding')">
                            {{ t('worktime', 'Immer aufrunden') }}
                        </NcCheckboxRadioSwitch>
                        <NcCheckboxRadioSwitch v-model="settings.vacation_rounding"
                            value="half" name="vacation-rounding" type="radio"
                            @update:model-value="saveSetting('vacation_rounding')">
                            {{ t('worktime', 'Ab 0,5 aufrunden') }}
                        </NcCheckboxRadioSwitch>
                        <NcCheckboxRadioSwitch v-model="settings.vacation_rounding"
                            value="none" name="vacation-rounding" type="radio"
                            @update:model-value="saveSetting('vacation_rounding')">
                            {{ t('worktime', 'Nicht runden, Bruchteile behalten') }}
                        </NcCheckboxRadioSwitch>
                    </div>
                </div>
            </SettingsCard>

            <SettingsCard v-if="canManageSettings"
                v-show="activeSection === 'sec-arbeitszeit'"
                id="sec-arbeitszeit" :name="t('worktime', 'Arbeitszeit-Regeln')">
                <div class="form-group">
                    <label>{{ t('worktime', 'Prüfung von Pausen und Höchstarbeitszeit') }} <InfoIcon>{{ t('worktime', 'Aus: keine Hinweise. Warnung: der Tag zeigt einen Hinweis, gespeichert wird immer. Sperre: ein von Hand angelegter oder in den Zeiten geänderter Eintrag, der Höchstarbeitszeit oder Mindestpause verletzt, wird abgelehnt. Das Ausstempeln an der Stempeluhr wird immer gespeichert.') }}</InfoIcon></label>
                    <NcCheckboxRadioSwitch v-model="settings.working_time_check_level" value="off" name="working-time-check-level" type="radio"
                        @update:model-value="saveSetting('working_time_check_level')">
                        {{ t('worktime', 'Aus') }}
                    </NcCheckboxRadioSwitch>
                    <NcCheckboxRadioSwitch v-model="settings.working_time_check_level" value="warning" name="working-time-check-level" type="radio"
                        @update:model-value="saveSetting('working_time_check_level')">
                        {{ t('worktime', 'Warnung') }}
                    </NcCheckboxRadioSwitch>
                    <NcCheckboxRadioSwitch v-model="settings.working_time_check_level" value="block" name="working-time-check-level" type="radio"
                        @update:model-value="saveSetting('working_time_check_level')">
                        {{ t('worktime', 'Sperre') }}
                    </NcCheckboxRadioSwitch>
                </div>
                <div class="form-group">
                    <label for="maxDailyHours">{{ t('worktime', 'Maximale tägliche Arbeitszeit (Stunden)') }} <InfoIcon>{{ t('worktime', 'Überschreitet die Arbeitszeit eines Tages diesen Wert, wird je nach Prüfstufe gewarnt oder der Eintrag abgelehnt. Nach §3 ArbZG sind maximal 10 Stunden erlaubt.') }}</InfoIcon></label>
                    <input id="maxDailyHours"
                        v-model.number="settings.max_daily_hours"
                        type="number"
                        min="1"
                        max="24"
                        step="0.5"
                        class="input-field input-small"
                        @change="saveSetting('max_daily_hours')">
                    <p class="help-text">
                        {{ t('worktime', 'Nach §3 ArbZG sind maximal 10 Stunden erlaubt (Ausnahmen möglich).') }}
                    </p>
                    <p v-if="belowGermanLaw('max_daily_hours', settings.max_daily_hours)" class="help-text">
                        {{ t('worktime', 'unter dem deutschen Arbeitszeitgesetz, nur zulässig, wenn für euch andere Regeln gelten') }}
                    </p>
                </div>
                <div class="form-group">
                    <NcCheckboxRadioSwitch v-model="settings.require_project"
                        @update:model-value="saveSettingBool('require_project')">
                        {{ t('worktime', 'Projekt erforderlich') }} <InfoIcon>{{ t('worktime', 'Wenn aktiv, muss bei jedem Zeiteintrag ein Projekt ausgewählt werden — sonst lässt sich der Eintrag nicht speichern.') }}</InfoIcon>
                    </NcCheckboxRadioSwitch>
                </div>
                <div class="form-group">
                    <NcCheckboxRadioSwitch v-model="settings.require_description"
                        @update:model-value="saveSettingBool('require_description')">
                        {{ t('worktime', 'Beschreibung erforderlich') }} <InfoIcon>{{ t('worktime', 'Wenn aktiv, muss bei jedem Zeiteintrag eine Beschreibung eingetragen werden — sonst lässt sich der Eintrag nicht speichern.') }}</InfoIcon>
                    </NcCheckboxRadioSwitch>
                </div>
                <div class="form-group">
                    <NcCheckboxRadioSwitch v-model="settings.allow_future_entries"
                        @update:model-value="saveSettingBool('allow_future_entries')">
                        {{ t('worktime', 'Zukünftige Einträge erlauben') }} <InfoIcon>{{ t('worktime', 'Wenn deaktiviert, können Mitarbeiter nur für heute oder vergangene Tage Zeiten eintragen — nicht im Voraus.') }}</InfoIcon>
                    </NcCheckboxRadioSwitch>
                </div>
                <div class="form-group">
                    <NcCheckboxRadioSwitch v-model="settings.punch_only"
                        :disabled="!punchOnlyLicensed"
                        @update:model-value="saveSettingBool('punch_only')">
                        {{ t('worktime', 'Zeiterfassung nur über die Stempeluhr') }} <InfoIcon>{{ t('worktime', 'Wenn aktiv, können Mitarbeitende nur ein- und ausstempeln und Pausen setzen. Einträge anlegen, ändern oder löschen können nur HR und Admins.') }}</InfoIcon>
                    </NcCheckboxRadioSwitch>
                    <p v-if="!punchOnlyLicensed" class="help-text">
                        {{ t('worktime', 'Nur mit WerkPlus verfügbar. Den Schlüssel trägst du unter Lizenz › WerkPlus ein.') }}
                        <WerkPlusUnlockLink />
                    </p>
                </div>
                <div class="form-group">
                    <label for="expenseAllowance">{{ t('worktime', 'Spesenpauschale je Tag außer Haus (Euro)') }} <InfoIcon>{{ t('worktime', 'Mitarbeitende markieren Buchungen als „außer Haus“. Je Tag zählt höchstens eine Pauschale. Sie erscheint in der Monatsübersicht und im Monats-PDF. Eine Änderung gilt nur für neue Markierungen.') }}</InfoIcon></label>
                    <input id="expenseAllowance"
                        v-model="settings.expense_allowance"
                        type="number"
                        min="0"
                        max="10000"
                        step="0.01"
                        class="input-field input-small"
                        :disabled="!projectBudgetLicensed"
                        @change="saveSetting('expense_allowance')">
                    <p v-if="!projectBudgetLicensed" class="help-text">
                        {{ t('worktime', 'Nur mit WerkPlus verfügbar. Den Schlüssel trägst du unter Lizenz › WerkPlus ein.') }}
                        <WerkPlusUnlockLink />
                    </p>
                </div>
            </SettingsCard>

            <SettingsCard v-if="canManageSettings"
                v-show="activeSection === 'sec-genehmigung'"
                id="sec-genehmigung" :name="t('worktime', 'Genehmigung')"
                :description="t('worktime', 'Steuert firmenweit, ob Vorgesetzte erfasste Zeiten freigeben und wer genehmigte Abwesenheiten ändern darf.')">
                <div class="form-group">
                    <NcCheckboxRadioSwitch :model-value="approvalMode" value="off" name="approval-mode" type="radio"
                        @update:model-value="selectApprovalMode">
                        {{ t('worktime', 'Aus') }}
                    </NcCheckboxRadioSwitch>
                    <NcCheckboxRadioSwitch :model-value="approvalMode" value="approval" name="approval-mode" type="radio"
                        @update:model-value="selectApprovalMode">
                        {{ t('worktime', 'Genehmigung durch Vorgesetzte') }} <InfoIcon>{{ t('worktime', 'Mitarbeitende reichen den Monat ein, Vorgesetzte genehmigen ihn. Ohne diese Option entfällt der Schritt und die erfassten Zeiten gelten direkt. Die Stundenberechnung ist in beiden Fällen gleich.') }}</InfoIcon>
                    </NcCheckboxRadioSwitch>
                    <NcCheckboxRadioSwitch :model-value="approvalMode" value="self_close" name="approval-mode" type="radio"
                        :disabled="!monthCloseLicensed"
                        @update:model-value="selectApprovalMode">
                        {{ t('worktime', 'Selbstabschluss durch Mitarbeitende (WerkPlus)') }} <InfoIcon>{{ t('worktime', 'Mitarbeitende schließen ihren Monat ab dem letzten Tag selbst ab. Danach ist der Monat gesperrt. HR und Admins können ihn mit Begründung wieder öffnen.') }}</InfoIcon>
                    </NcCheckboxRadioSwitch>
                    <p v-if="!monthCloseLicensed" class="help-text">
                        {{ t('worktime', 'Nur mit WerkPlus verfügbar. Den Schlüssel trägst du unter Lizenz › WerkPlus ein.') }}
                        <WerkPlusUnlockLink />
                    </p>
                </div>
                <div class="form-group">
                    <label>{{ t('worktime', 'Genehmigte Abwesenheiten') }}</label>
                    <NcCheckboxRadioSwitch v-model="settings.approved_absence_self_change"
                        @update:model-value="saveSettingBool('approved_absence_self_change')">
                        {{ t('worktime', 'Mitarbeitende dürfen genehmigte Abwesenheiten selbst ändern und stornieren') }} <InfoIcon>{{ t('worktime', 'Betrifft Urlaub und andere genehmigte Abwesenheiten, die noch nicht begonnen haben. Wenn deaktiviert, können das nur HR und Admins. Offene Anträge und Krankmeldungen bleiben für Mitarbeitende änderbar.') }}</InfoIcon>
                    </NcCheckboxRadioSwitch>
                </div>
            </SettingsCard>

            <SettingsCard v-if="canManageSettings"
                v-show="activeSection === 'sec-absenzen'"
                id="sec-absenzen" :name="t('worktime', 'Teiltages-Absenzen')"
                :description="t('worktime', 'Steuert firmenweit stundenweise Krankmeldungen und Notarbeit an genehmigten Urlaubstagen. Standardmäßig deaktiviert.')">
                <div class="form-group">
                    <NcCheckboxRadioSwitch v-model="settings.hourly_sick_enabled"
                        @update:model-value="saveSettingBool('hourly_sick_enabled')">
                        {{ t('worktime', 'Stundenweise Krankmeldung erlauben') }} <InfoIcon>{{ t('worktime', 'Wenn aktiv, können Mitarbeitende an einem Einzeltag stundenweise krank sein und die restliche Zeit arbeiten. Die Krank-Stunden füllen bis zum Tagessoll, ohne künstliche Überstunden.') }}</InfoIcon>
                    </NcCheckboxRadioSwitch>
                </div>
                <div class="form-group">
                    <NcCheckboxRadioSwitch v-model="settings.emergency_work_enabled"
                        @update:model-value="saveSettingBool('emergency_work_enabled')">
                        {{ t('worktime', 'Notarbeit im Urlaub erlauben') }} <InfoIcon>{{ t('worktime', 'Wenn aktiv, können Mitarbeitende an einem genehmigten vollen Urlaubstag Notarbeit erfassen. Der Urlaub bleibt bestehen, die Arbeit zählt als Überstunden. Eine Begründung ist Pflicht, der/die Vorgesetzte wird informiert.') }}</InfoIcon>
                    </NcCheckboxRadioSwitch>
                </div>
                <div class="form-group">
                    <NcCheckboxRadioSwitch v-model="settings.emergency_work_requires_approval"
                        :disabled="settings.emergency_work_enabled !== true"
                        @update:model-value="saveSettingBool('emergency_work_requires_approval')">
                        {{ t('worktime', 'Notarbeit muss freigegeben werden') }} <InfoIcon>{{ t('worktime', 'Wenn aktiv, zählt eine erfasste Notarbeit erst nach Freigabe durch den/die Vorgesetzte(n) in die Überstunden. Nur relevant, wenn Notarbeit im Urlaub erlaubt ist.') }}</InfoIcon>
                    </NcCheckboxRadioSwitch>
                </div>
            </SettingsCard>

            <SettingsCard v-if="canManageSettings"
                v-show="activeSection === 'sec-pausen'"
                id="sec-pausen" :name="t('worktime', 'Pausenregelung')"
                :description="t('worktime', 'Mindestpause gemäß deutschem Arbeitszeitgesetz')">
                <div class="form-row">
                    <div class="form-group">
                        <label for="break6h">{{ t('worktime', 'Bei >6h Arbeitszeit (min)') }} <InfoIcon>{{ t('worktime', 'Gesetzliche Mindestpause bei mehr als 6 Stunden Arbeitszeit. Wird beim Anlegen eines Zeiteintrags automatisch als Vorschlag eingetragen.') }}</InfoIcon></label>
                        <input id="break6h"
                            v-model.number="settings.min_break_minutes_6h"
                            type="number"
                            min="0"
                            max="120"
                            class="input-field input-small"
                            @change="saveSetting('min_break_minutes_6h')">
                    <p v-if="belowGermanLaw('min_break_minutes_6h', settings.min_break_minutes_6h)" class="help-text">
                        {{ t('worktime', 'unter dem deutschen Arbeitszeitgesetz, nur zulässig, wenn für euch andere Regeln gelten') }}
                    </p>
                    </div>
                    <div class="form-group">
                        <label for="break9h">{{ t('worktime', 'Bei >9h Arbeitszeit (min)') }} <InfoIcon>{{ t('worktime', 'Gesetzliche Mindestpause bei mehr als 9 Stunden Arbeitszeit. Wird beim Anlegen eines Zeiteintrags automatisch als Vorschlag eingetragen.') }}</InfoIcon></label>
                        <input id="break9h"
                            v-model.number="settings.min_break_minutes_9h"
                            type="number"
                            min="0"
                            max="120"
                            class="input-field input-small"
                            @change="saveSetting('min_break_minutes_9h')">
                    <p v-if="belowGermanLaw('min_break_minutes_9h', settings.min_break_minutes_9h)" class="help-text">
                        {{ t('worktime', 'unter dem deutschen Arbeitszeitgesetz, nur zulässig, wenn für euch andere Regeln gelten') }}
                    </p>
                    </div>
                    <div class="form-group">
                        <label for="maxPause">{{ t('worktime', 'Max. Pausendauer (min)') }} <InfoIcon>{{ t('worktime', 'Läuft eine laufende Pause (Stempeluhr) länger als dieser Wert, erhält der Mitarbeiter eine Erinnerung („Bist du noch in der Pause?“).') }}</InfoIcon></label>
                        <input id="maxPause"
                            v-model.number="settings.max_pause_minutes"
                            type="number"
                            min="0"
                            max="480"
                            class="input-field input-small"
                            @change="saveSetting('max_pause_minutes')">
                    </div>
                </div>
            </SettingsCard>

            <SettingsCard v-if="canManageSettings"
                v-show="activeSection === 'sec-pdf'"
                id="sec-pdf" :name="t('worktime', 'PDF-Archiv')"
                :description="t('worktime', 'Genehmigte Monatsberichte werden automatisch als PDF archiviert.')">
                <div class="form-group">
                    <label>{{ t('worktime', 'Archiv-Ordner') }} <InfoIcon>{{ t('worktime', 'Wenn ein Monat genehmigt wird, speichert WorkTime automatisch einen PDF-Bericht in diesem Ordner. Der Ordner liegt in deinem persönlichen Speicher — nur du als Admin hast Zugriff. Die automatische Archivierung greift nur bei aktivierter Genehmigung; ist sie deaktiviert, nutze den PDF-Export in der Monatsübersicht.') }}</InfoIcon></label>
                    <div class="folder-picker">
                        <NcButton variant="secondary" @click="openFolderPicker">
                            <template #icon>
                                <Folder :size="20" />
                            </template>
                            {{ t('worktime', 'Ordner auswählen') }}
                        </NcButton>
                        <span class="selected-path">
                            {{ settings.pdf_archive_path || t('worktime', 'Nicht konfiguriert') }}
                        </span>
                    </div>
                    <p class="help-text">
                        {{ t('worktime', 'PDFs werden in deinem persönlichen Ordner gespeichert. Nur du hast Zugriff.') }}
                    </p>
                    <p class="help-text pdf-structure">
                        {{ t('worktime', 'Struktur: {path}/{Jahr}/{Nachname_Vorname}/Arbeitszeitnachweis_YYYY-MM.pdf', { path: settings.pdf_archive_path || '...' }) }}
                    </p>
                </div>

                <div v-if="settings.pdf_archive_path" class="form-group archive-status">
                    <label>{{ t('worktime', 'Archivierungs-Status') }} <InfoIcon>{{ t('worktime', 'Die PDF-Archivierung läuft über einen Hintergrund-Job (ca. alle 5 Minuten). Hier siehst du ausstehende und fehlgeschlagene Archivierungen.') }}</InfoIcon></label>
                    <NcLoadingIcon v-if="archiveLoading" :size="20" />
                    <template v-else>
                        <p class="help-text">
                            {{ t('worktime', '{pending} ausstehend · {failed} fehlgeschlagen', { pending: archiveStatus.pending, failed: archiveStatus.failed }) }}
                        </p>
                        <div v-if="archiveFailedJobs.length" class="archive-failed-list">
                            <div v-for="job in archiveFailedJobs" :key="job.id" class="archive-failed-row">
                                <div class="archive-failed-info">
                                    <strong>{{ job.employeeName }}</strong>
                                    <span class="archive-failed-month">{{ archiveMonthLabel(job.month) }} {{ job.year }}</span>
                                    <span v-if="job.lastError" class="archive-failed-error">{{ job.lastError }}</span>
                                </div>
                                <NcButton variant="secondary"
                                    :disabled="archiveRetryingId === job.id"
                                    @click="retryArchiveJob(job)">
                                    {{ t('worktime', 'Erneut versuchen') }}
                                </NcButton>
                            </div>
                        </div>
                        <div v-if="archiveDoneJobs.length" class="archive-done-list">
                            <p class="help-text archive-done-caption">{{ t('worktime', 'Zuletzt archiviert') }}</p>
                            <div v-for="job in archiveDoneJobs" :key="job.id" class="archive-done-row">
                                <span class="archive-done-check">✓</span>
                                <span class="archive-done-name">{{ job.employeeName }} · {{ archiveMonthLabel(job.month) }} {{ job.year }}</span>
                                <span class="archive-done-date">{{ archiveDate(job.processedAt) }}</span>
                            </div>
                        </div>
                        <NcButton variant="tertiary" @click="loadArchiveStatus">
                            {{ t('worktime', 'Aktualisieren') }}
                        </NcButton>
                    </template>
                </div>
            </SettingsCard>

            <SettingsCard v-if="canManageEmployees"
                v-show="activeSection === 'sec-betriebsferien'"
                id="sec-betriebsferien" :name="t('worktime', 'Betriebsferien')"
                :description="t('worktime', 'Trage Betriebsferien zentral für alle oder ausgewählte Mitarbeiter als Urlaub ein.')">
                <BetriebsferienSettings :employees="employees" />
            </SettingsCard>

            <SettingsCard v-if="canManageEmployees"
                v-show="activeSection === 'sec-freistellung'"
                id="sec-freistellung" :name="t('worktime', 'Bezahlte Freistellung')"
                :description="t('worktime', 'Trage eine bezahlte Freistellung ganztags oder stundenweise für alle oder ausgewählte Mitarbeiter ein.')">
                <PaidReleaseSettings :employees="employees" />
            </SettingsCard>

            <SettingsCard v-if="canManageSettings"
                v-show="activeSection === 'sec-zeitzuschlaege'"
                id="sec-zeitzuschlaege" :name="t('worktime', 'Zeitzuschläge')"
                :description="t('worktime', 'Zuschläge werden je Kategorie auf die gearbeiteten Stunden gerechnet.')">
                <TimeSurchargeSettings />
            </SettingsCard>

            <SettingsCard v-if="canManageSettings"
                v-show="activeSection === 'sec-sondertage'"
                id="sec-sondertage" :name="t('worktime', 'Sondertage')"
                :description="t('worktime', 'Lege fest, wie Heiligabend und Silvester behandelt werden.')">
                <div class="form-group">
                    <label class="special-day-label">
                        {{ t('worktime', 'Heiligabend (24.12.)') }} <InfoIcon>{{ t('worktime', 'Halber freier Tag halbiert das Tagessoll, ganzer freier Tag setzt es auf null. Beispiel: Bei 8 h/Tag werden 4 h bzw. 0 h als Soll angerechnet.') }}</InfoIcon>
                    </label>
                    <div class="special-day-options">
                        <NcCheckboxRadioSwitch v-model="settings.christmas_eve_half_day"
                            value="none" name="christmas-eve-mode" type="radio"
                            @update:model-value="saveSetting('christmas_eve_half_day')">
                            {{ t('worktime', 'Normaler Arbeitstag') }}
                        </NcCheckboxRadioSwitch>
                        <NcCheckboxRadioSwitch v-model="settings.christmas_eve_half_day"
                            value="half" name="christmas-eve-mode" type="radio"
                            @update:model-value="saveSetting('christmas_eve_half_day')">
                            {{ t('worktime', 'Halber freier Tag') }}
                        </NcCheckboxRadioSwitch>
                        <NcCheckboxRadioSwitch v-model="settings.christmas_eve_half_day"
                            value="full" name="christmas-eve-mode" type="radio"
                            @update:model-value="saveSetting('christmas_eve_half_day')">
                            {{ t('worktime', 'Ganzer freier Tag') }}
                        </NcCheckboxRadioSwitch>
                    </div>
                </div>
                <div class="form-group">
                    <label class="special-day-label">
                        {{ t('worktime', 'Silvester (31.12.)') }} <InfoIcon>{{ t('worktime', 'Halber freier Tag halbiert das Tagessoll, ganzer freier Tag setzt es auf null. Beispiel: Bei 8 h/Tag werden 4 h bzw. 0 h als Soll angerechnet.') }}</InfoIcon>
                    </label>
                    <div class="special-day-options">
                        <NcCheckboxRadioSwitch v-model="settings.new_years_eve_half_day"
                            value="none" name="new-years-eve-mode" type="radio"
                            @update:model-value="saveSetting('new_years_eve_half_day')">
                            {{ t('worktime', 'Normaler Arbeitstag') }}
                        </NcCheckboxRadioSwitch>
                        <NcCheckboxRadioSwitch v-model="settings.new_years_eve_half_day"
                            value="half" name="new-years-eve-mode" type="radio"
                            @update:model-value="saveSetting('new_years_eve_half_day')">
                            {{ t('worktime', 'Halber freier Tag') }}
                        </NcCheckboxRadioSwitch>
                        <NcCheckboxRadioSwitch v-model="settings.new_years_eve_half_day"
                            value="full" name="new-years-eve-mode" type="radio"
                            @update:model-value="saveSetting('new_years_eve_half_day')">
                            {{ t('worktime', 'Ganzer freier Tag') }}
                        </NcCheckboxRadioSwitch>
                    </div>
                </div>
                <div class="form-group">
                    <NcCheckboxRadioSwitch v-model="settings.bavaria_assumption_day"
                        type="switch"
                        @update:model-value="saveSettingBool('bavaria_assumption_day')">
                        {{ t('worktime', 'Mariä Himmelfahrt (15.08.) gilt bei uns in Bayern') }}
                    </NcCheckboxRadioSwitch>
                    <p class="help-text">
                        {{ t('worktime', 'In Bayern gilt Mariä Himmelfahrt nur in Gemeinden mit überwiegend katholischer Bevölkerung. Im Saarland gilt er landesweit, dafür gibt es keinen Schalter. Die Änderung gilt ab heute.') }}
                    </p>
                </div>
                <p class="help-text">
                    {{ t('worktime', 'Hinweis: Änderungen wirken sich auf neu generierte Feiertage aus. Generiere die Feiertage erneut, um die Änderungen anzuwenden.') }}
                </p>
            </SettingsCard>

            <SettingsCard v-if="canManageHolidays"
                v-show="activeSection === 'sec-feiertage'"
                id="sec-feiertage" :name="t('worktime', 'Feiertage')"
                :description="t('worktime', 'Feiertage anzeigen, hinzufügen, bearbeiten und löschen. Feiertage, die nur in einzelnen Gemeinden gelten (zum Beispiel Fronleichnam in Teilen Sachsens und Thüringens oder das Augsburger Friedensfest), werden nicht automatisch erzeugt und lassen sich von Hand anlegen.')">
                <div class="form-row holiday-filters">
                    <div class="form-group">
                        <label for="holidayYear">{{ t('worktime', 'Jahr') }}</label>
                        <input id="holidayYear"
                            v-model.number="holidayYear"
                            type="number"
                            :min="2020"
                            :max="2050"
                            class="input-field input-small"
                            @change="loadHolidays">
                    </div>
                    <div class="form-group">
                        <label for="holidayStateFilter">{{ t('worktime', 'Bundesland') }}</label>
                        <NcSelect label-outside input-id="holidayStateFilter"
                            v-model="selectedHolidayStateFilter"
                            :options="holidayStateFilterOptions"
                            @update:model-value="filterHolidays" />
                    </div>
                    <NcButton variant="secondary" @click="generateHolidays">
                        {{ t('worktime', 'Auto-Generieren') }}
                    </NcButton>
                    <NcButton variant="primary" @click="openHolidayForm(null)">
                        <template #icon>
                            <Plus :size="20" />
                        </template>
                        {{ t('worktime', 'Feiertag hinzufügen') }}
                    </NcButton>
                </div>

                <NcLoadingIcon v-if="loadingHolidays" :size="32" />

                <div v-else-if="groupedHolidays.length > 0" class="settings-table-card wt-fit">
                <table class="holiday-table wt-fit-table">
                    <thead>
                        <tr>
                            <th class="col-expand"></th>
                            <th>{{ t('worktime', 'Datum') }}</th>
                            <th>{{ t('worktime', 'Name') }}</th>
                            <th>{{ t('worktime', 'Bundesländer') }}</th>
                            <th>{{ t('worktime', 'Umfang') }}</th>
                            <th>{{ t('worktime', 'Typ') }}</th>
                            <th>{{ t('worktime', 'Aktionen') }}</th>
                        </tr>
                    </thead>
                    <tbody>
                        <template v-for="group in groupedHolidays" :key="group.key">
                            <tr class="holiday-row" @click="toggleGroupExpand(group.key)">
                                <td class="col-expand">
                                    <ChevronRight v-if="!expandedGroups.includes(group.key)" :size="20" />
                                    <ChevronDown v-else :size="20" />
                                </td>
                                <td>{{ formatDate(group.date) }}</td>
                                <td>{{ group.name }}</td>
                                <td>
                                    <span class="state-count">{{ n('worktime', '%n Bundesland', '%n Bundesländer', group.states.length) }}</span>
                                </td>
                                <td :data-label="t('worktime', 'Umfang')">{{ group.scope < 1.0 ? t('worktime', '½ Tag') : t('worktime', '1 Tag') }}</td>
                                <td>
                                    <span :class="['wt-badge', group.isManual ? 'wt-badge--info' : 'wt-badge--neutral']">
                                        {{ group.isManual ? t('worktime', 'Manuell') : t('worktime', 'Auto') }}
                                    </span>
                                </td>
                                <td class="actions wt-fit-actions" @click.stop>
                                    <NcButton variant="tertiary"
                                        :aria-label="t('worktime', 'Bearbeiten')"
                                        @click="openHolidayGroupForm(group)">
                                        <template #icon>
                                            <Pencil :size="20" />
                                        </template>
                                    </NcButton>
                                    <NcButton variant="tertiary"
                                        :aria-label="t('worktime', 'Löschen')"
                                        @click="confirmDeleteHolidayGroup(group)">
                                        <template #icon>
                                            <Close :size="20" />
                                        </template>
                                    </NcButton>
                                </td>
                            </tr>
                            <tr v-if="expandedGroups.includes(group.key)" :key="group.key + '-details'" class="holiday-details-row">
                                <td colspan="7">
                                    <div class="state-chips">
                                        <span v-for="state in group.states" :key="state" class="state-chip">
                                            {{ federalStates[state] || state }}
                                        </span>
                                    </div>
                                </td>
                            </tr>
                        </template>
                    </tbody>
                </table>
                </div>

                <NcEmptyContent v-else
                    :name="t('worktime', 'Keine Feiertage')"
                    :description="t('worktime', 'Keine Feiertage für diese Auswahl gefunden.')">
                    <template #icon>
                        <CalendarBlank :size="64" />
                    </template>
                </NcEmptyContent>

                <FormDialog v-if="showHolidayForm"
                    label-id="wt-holiday-form-title"
                    :title="editingHoliday ? t('worktime', 'Feiertag bearbeiten') : t('worktime', 'Neuer Feiertag')"
                    :error="dialogError"
                    :saving="dialogSaving"
                    @close="closeHolidayForm">
                    <div class="form-group">
                        <label for="holidayDate">{{ t('worktime', 'Datum') }}</label>
                        <NcDateTimePicker id="holidayDate"
                            :aria-label="t('worktime', 'Datum')"
                            v-model="holidayFormData.date" clearable
                            type="date"
                            format="dd.MM.yyyy" />
                    </div>
                    <div class="form-group">
                        <label for="holidayName">{{ t('worktime', 'Name') }}</label>
                        <input id="holidayName"
                            v-model="holidayFormData.name"
                            type="text"
                            class="input-field"
                            :placeholder="t('worktime', 'z.B. Brückentag')">
                    </div>
                    <div v-if="!editingHoliday" class="form-group">
                        <label>{{ t('worktime', 'Bundesländer') }}</label>
                        <div class="state-selection">
                            <NcButton variant="tertiary" @click="selectAllStates">
                                {{ t('worktime', 'Alle auswählen') }}
                            </NcButton>
                            <NcButton variant="tertiary" @click="deselectAllStates">
                                {{ t('worktime', 'Alle abwählen') }}
                            </NcButton>
                        </div>
                        <div class="state-checkboxes">
                            <NcCheckboxRadioSwitch v-for="(label, id) in federalStates"
                                :key="id"
                                :model-value="holidayFormData.federalStates.includes(id)"
                                @update:model-value="toggleState(id, $event)">
                                {{ label }}
                            </NcCheckboxRadioSwitch>
                        </div>
                    </div>
                    <div v-else class="form-group">
                        <label>{{ t('worktime', 'Bundesländer') }}</label>
                        <div class="state-chips readonly">
                            <span v-for="state in holidayFormData.federalStates" :key="state" class="state-chip">
                                {{ federalStates[state] || state }}
                            </span>
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="holidayScope">{{ t('worktime', 'Umfang') }}</label>
                        <NcSelect label-outside
                            input-id="holidayScope"
                            v-model="selectedHolidayScope"
                            :options="scopeOptions"
                            :clearable="false" />
                    </div>
                    <template #actions>
                        <NcButton variant="tertiary" :disabled="dialogSaving" @click="closeHolidayForm">
                            {{ t('worktime', 'Abbrechen') }}
                        </NcButton>
                        <NcButton variant="primary"
                            :disabled="!isHolidayFormValid || dialogSaving"
                            @click="saveHoliday">
                            {{ editingHoliday ? t('worktime', 'Speichern') : t('worktime', 'Erstellen') }}
                        </NcButton>
                    </template>
                </FormDialog>

                </SettingsCard>

            <SettingsCard v-if="canManageEmployees"
                v-show="activeSection === 'sec-jahresuebertrag'"
                id="sec-jahresuebertrag" :name="t('worktime', 'Jahresübertrag')"
                :description="t('worktime', '„Stand 31.12.“ zeigt den Stand am Ende von {year}. „Übertrag“ ist der Wert, der ins Jahr {next} übernommen wird. Vorausgefüllt ist der Stand. Ändere den Wert, wenn weniger oder mehr übernommen werden soll, und notiere den Grund. Wähle dann die Mitarbeiter aus und übertrage sie. Ein durchgeführter Übertrag ist verbindlich.', { year: carryoverYear - 1, next: carryoverYear })">
                <div class="form-group carryover-cap">
                    <label for="carryoverCap">{{ t('worktime', 'Höchstgrenze Überstunden-Übertrag (h)') }} <InfoIcon>{{ t('worktime', 'Leer heißt unbegrenzt. Wer darüber liegt, für den entscheidest du beim Übertrag, was mit dem Überhang passiert. Es wird nichts automatisch gekürzt.') }}</InfoIcon></label>
                    <input id="carryoverCap"
                        v-model="settings.carryover_cap_hours"
                        type="number"
                        min="0"
                        max="10000"
                        step="any"
                        class="input-field input-small"
                        :disabled="!carryoverCapLicensed || !canManageSettings"
                        @change="saveSetting('carryover_cap_hours')">
                    <p v-if="!carryoverCapLicensed" class="help-text">
                        {{ t('worktime', 'Die Begrenzung beim Jahresübertrag ist Teil von WerkPlus') }}.
                        {{ t('worktime', 'Gespeicherte Werte bleiben erhalten.') }}
                        <WerkPlusUnlockLink />
                    </p>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <select v-model.number="carryoverYear"
                            class="input-field"
                            :disabled="transferringCarryovers"
                            @change="loadCarryovers">
                            <option v-for="y in carryoverYearOptions" :key="y" :value="y">
                                {{ y - 1 }} → {{ y }}
                            </option>
                        </select>
                    </div>
                    <div v-if="carryoverSourceYearStatus" class="form-group carryover-year-status">
                        <span v-if="carryoverSourceYearStatus === 'closed'" class="year-status year-status--closed">
                            ✓ {{ t('worktime', 'Alle Monate {year} genehmigt', { year: carryoverYear - 1 }) }}
                        </span>
                        <span v-else-if="carryoverSourceYearStatus === 'open'" class="year-status year-status--open">
                            ⚠ {{ t('worktime', '{year}: Noch offene Monate', { year: carryoverYear - 1 }) }}
                        </span>
                    </div>
                    <div v-if="carryoverEmployees.length > 0" class="carryover-bulk">
                        <span v-if="selectedCarryovers.length > 0" class="carryover-bulk-count">
                            {{ t('worktime', '{selected} von {total} ausgewählt', { selected: selectedCarryovers.length, total: selectableCarryovers.length }) }}
                        </span>
                        <NcButton variant="primary"
                            class="carryover-bulk-button"
                            :disabled="selectedCarryovers.length === 0 || transferringCarryovers"
                            @click="openTransferDialog">
                            {{ selectedCarryovers.length > 0 ? t('worktime', '{count} übertragen', { count: selectedCarryovers.length }) : t('worktime', 'Übertragen') }}
                        </NcButton>
                    </div>
                </div>
                <div v-if="carryoverEmployees.length > 0" class="settings-table-card settings-table-card--compact">
                <table class="carryover-table carryover-table--compact">
                    <thead>
                        <tr class="carryover-group-row">
                            <th />
                            <th />
                            <th colspan="2" class="carryover-group">{{ t('worktime', 'Überstunden (h)') }}</th>
                            <th colspan="2" class="carryover-group">{{ t('worktime', 'Urlaub (Tage)') }}</th>
                            <th />
                        </tr>
                        <tr>
                            <th class="carryover-select">
                                <NcCheckboxRadioSwitch :model-value="allCarryoversSelected"
                                    :indeterminate="selectedCarryovers.length > 0 && !allCarryoversSelected"
                                    :disabled="selectableCarryovers.length === 0"
                                    :aria-label="t('worktime', 'Alle auswählen')"
                                    @update:model-value="selectAllCarryovers" />
                            </th>
                            <th>{{ t('worktime', 'Mitarbeiter') }}</th>
                            <th class="text-right">{{ t('worktime', 'Stand 31.12.') }}</th>
                            <th class="text-right">{{ t('worktime', 'Übertrag') }}</th>
                            <th class="text-right">{{ t('worktime', 'Stand 31.12.') }}</th>
                            <th class="text-right">{{ t('worktime', 'Übertrag') }}</th>
                            <th>{{ t('worktime', 'Bemerkung') }}</th>
                        </tr>
                    </thead>
                    <tbody>
                        <template v-for="emp in carryoverEmployees" :key="emp.employeeId">
                        <tr :class="['carryover-row', { 'carryover-row--selected': emp.selected && isCarryoverSelectable(emp) }]">
                            <td class="carryover-select">
                                <NcCheckboxRadioSwitch v-if="isCarryoverSelectable(emp)"
                                    v-model="emp.selected"
                                    :aria-label="t('worktime', '{name} auswählen', { name: emp.fullName })" />
                                <NcCheckboxRadioSwitch v-else-if="!emp.isLocked && emp.openRequests.length > 0"
                                    :model-value="false"
                                    disabled
                                    :title="t('worktime', 'Erst über offene Anträge entscheiden')"
                                    :aria-label="t('worktime', '{name} auswählen', { name: emp.fullName })" />
                                <NcCheckboxRadioSwitch v-else-if="needsExcessDecision(emp)"
                                    :model-value="false"
                                    disabled
                                    :title="t('worktime', 'Erst über den Überhang entscheiden')"
                                    :aria-label="t('worktime', '{name} auswählen', { name: emp.fullName })" />
                            </td>
                            <td>
                                <button v-if="emp.wasActive"
                                    type="button"
                                    class="carryover-toggle"
                                    :title="t('worktime', 'Zusammensetzung anzeigen')"
                                    :aria-label="t('worktime', 'Zusammensetzung für {name} anzeigen', { name: emp.fullName })"
                                    :aria-expanded="String(emp.expanded)"
                                    @click="emp.expanded = !emp.expanded">
                                    <ChevronDown v-if="emp.expanded" :size="20" />
                                    <ChevronRight v-else :size="20" />
                                    <span>{{ emp.fullName }}</span>
                                </button>
                                <span v-else class="carryover-name">{{ emp.fullName }}</span>
                            </td>
                            <td class="text-right carryover-actual">
                                <span v-if="emp.wasActive" :class="emp.actualOvertimeHours < 0 ? 'value-negative' : ''">
                                    {{ carryoverHours(emp.actualOvertimeHours) }}
                                </span>
                                <span v-else class="value-na">–</span>
                            </td>
                            <td class="text-right">
                                <span v-if="emp.openingBalanceCounts" class="carryover-opening">{{ t('worktime', 'Stundenkonto ab {date}', { date: formatDateDisplay(emp.timeBalanceStartDate) }) }}</span>
                                <template v-else-if="!emp.isLocked && settlesExcess(emp)">
                                    <span class="carryover-capped">{{ carryoverHours(carryoverCapHours) }}</span>
                                    <span class="carryover-capped-label">{{ t('worktime', 'Grenze') }}</span>
                                </template>
                                <template v-else-if="!emp.isLocked">
                                    <HoursInput v-model="emp.overtimeHours"
                                        class="input-small carryover-input"
                                        :class="{ 'carryover-input--changed': overtimeDeviation(emp) !== 0 }"
                                        :disabled="emp.openRequests.length > 0"
                                        :aria-label="t('worktime', 'Überstunden-Übertrag für {name}', { name: emp.fullName })"
                                        @invalid="onInvalidHours"
                                        @change="autoSaveCarryover(emp)" />
                                    <span v-if="overtimeDeviation(emp) !== 0" class="carryover-deviation">
                                        {{ t('worktime', '{value} ggü. Stand', { value: formatSignedDuration(hoursToMinutes(emp.overtimeHours) - hoursToMinutes(emp.actualOvertimeHours)) }) }}
                                    </span>
                                </template>
                                <span v-else class="carryover-locked-value">{{ carryoverHours(emp.overtimeHours) }}</span>
                            </td>
                            <td class="text-right carryover-actual">
                                <span v-if="emp.wasActive">{{ carryoverDays(emp.actualVacationRemaining) }}</span>
                                <span v-else class="value-na">–</span>
                            </td>
                            <td class="text-right">
                                <template v-if="!emp.isLocked">
                                    <input v-model.number="emp.vacationDays"
                                        type="number"
                                        step="0.5"
                                        min="0"
                                        class="input-field input-small carryover-input carryover-input--days"
                                        :class="{ 'carryover-input--changed': vacationDeviation(emp) !== 0 }"
                                        :disabled="emp.openRequests.length > 0"
                                        :aria-label="t('worktime', 'Urlaubs-Übertrag für {name}', { name: emp.fullName })"
                                        @change="autoSaveCarryover(emp)">
                                    <span v-if="vacationDeviation(emp) !== 0" class="carryover-deviation">
                                        {{ t('worktime', '{value} ggü. Stand', { value: carryoverDays(vacationDeviation(emp), true) }) }}
                                    </span>
                                </template>
                                <span v-else class="carryover-locked-value">{{ carryoverDays(emp.vacationDays) }}</span>
                            </td>
                            <td class="carryover-note-cell">
                                <input v-if="!emp.isLocked"
                                    v-model="emp.note"
                                    type="text"
                                    class="input-field carryover-note"
                                    :disabled="emp.openRequests.length > 0"
                                    :title="emp.note"
                                    :aria-label="t('worktime', 'Bemerkung für {name}', { name: emp.fullName })"
                                    @change="autoSaveCarryover(emp)">
                                <div v-else class="carryover-note-actions">
                                    <span class="carryover-locked-note" :title="emp.note">{{ emp.note || '–' }}</span>
                                    <span class="carryover-locked-label">
                                        <LockOutline :size="16" />
                                        {{ t('worktime', 'Übertragen') }}
                                    </span>
                                    <NcButton variant="tertiary" @click="openCancelModal(emp)">
                                        {{ t('worktime', 'Korrektur') }}
                                    </NcButton>
                                </div>
                            </td>
                        </tr>
                        <tr v-if="emp.wasActive && emp.expanded" class="carryover-detail-row">
                            <td colspan="7">
                                <div class="carryover-breakdown">
                                    <table>
                                        <caption>{{ t('worktime', 'Überstunden') }}</caption>
                                        <tbody>
                                            <tr>
                                                <td>{{ t('worktime', 'Erarbeitet {year}', { year: carryoverYear - 1 }) }}</td>
                                                <td class="text-right">{{ carryoverHours(emp.breakdown.overtimeYearHours) }}</td>
                                            </tr>
                                            <tr>
                                                <td>{{ emp.sourceHasOpeningBalance ? t('worktime', 'Anfangsbestand ab {date}', { date: formatDateDisplay(emp.timeBalanceStartDate) }) : t('worktime', 'Übertrag aus {year}', { year: carryoverYear - 2 }) }}</td>
                                                <td class="text-right">{{ carryoverHours(emp.breakdown.overtimeCarryoverHours) }}</td>
                                            </tr>
                                            <tr>
                                                <td>{{ t('worktime', 'Ausgezahlt {year}', { year: carryoverYear - 1 }) }}</td>
                                                <td class="text-right">{{ carryoverHours(-emp.breakdown.overtimePaidOutHours) }}</td>
                                            </tr>
                                            <tr v-if="emp.breakdown.overtimeForfeitedHours">
                                                <td>{{ t('worktime', 'Ausgebucht {year}', { year: carryoverYear - 1 }) }}</td>
                                                <td class="text-right">{{ carryoverHours(-emp.breakdown.overtimeForfeitedHours) }}</td>
                                            </tr>
                                            <tr class="carryover-breakdown-sum">
                                                <td>{{ t('worktime', 'Stand 31.12.{year}', { year: carryoverYear - 1 }) }}</td>
                                                <td class="text-right">{{ carryoverHours(emp.actualOvertimeHours) }}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                    <table v-if="emp.breakdown.vacationEntitlementDays !== null">
                                        <caption>{{ t('worktime', 'Urlaub') }}</caption>
                                        <tbody>
                                            <tr>
                                                <td>{{ t('worktime', 'Anspruch {year}', { year: carryoverYear - 1 }) }}</td>
                                                <td class="text-right">{{ carryoverDays(emp.breakdown.vacationEntitlementDays) }}</td>
                                            </tr>
                                            <tr>
                                                <td>{{ t('worktime', 'Übertrag aus {year}', { year: carryoverYear - 2 }) }}</td>
                                                <td class="text-right">{{ carryoverDays(emp.breakdown.vacationCarryoverDays, true) }}</td>
                                            </tr>
                                            <tr v-if="emp.breakdown.vacationUsedBeforeEntryDays !== 0">
                                                <td>{{ t('worktime', 'Anderswo bereits genommen') }}</td>
                                                <td class="text-right">{{ carryoverDays(-emp.breakdown.vacationUsedBeforeEntryDays, true) }}</td>
                                            </tr>
                                            <tr>
                                                <td>{{ t('worktime', 'Genehmigter Urlaub') }}</td>
                                                <td class="text-right">{{ carryoverDays(-emp.breakdown.vacationUsedDays, true) }}</td>
                                            </tr>
                                            <tr v-if="emp.breakdown.vacationExitAdjustmentDays !== 0">
                                                <td>{{ t('worktime', 'Ausgleich bei Austritt') }}</td>
                                                <td class="text-right">{{ carryoverDays(emp.breakdown.vacationExitAdjustmentDays, true) }}</td>
                                            </tr>
                                            <tr class="carryover-breakdown-sum">
                                                <td>{{ t('worktime', 'Stand 31.12.{year}', { year: carryoverYear - 1 }) }}</td>
                                                <td class="text-right">{{ carryoverDays(emp.actualVacationRemaining) }}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </td>
                        </tr>
                        <tr v-if="!emp.isLocked && emp.openRequests.length > 0" class="carryover-hint-row">
                            <td colspan="7">
                                <NcNoteCard type="warning" class="carryover-open-requests">
                                    {{ t('worktime', 'Noch nicht entschieden: {requests}. Der Übertrag ist erst möglich, wenn unter Genehmigungen darüber entschieden ist.', { requests: emp.openRequests.map(requestLabel).join(', ') }) }}
                                </NcNoteCard>
                            </td>
                        </tr>
                        <tr v-if="!emp.isLocked && excessHours(emp) > 0" class="carryover-hint-row">
                            <td colspan="7">
                                <NcNoteCard type="info" class="carryover-excess">
                                    <p>{{ t('worktime', 'Der Übertrag liegt {hours} h über der Höchstgrenze von {cap} h. Was passiert mit dem Überhang?', { hours: excessLabel(emp), cap: formatMinutes(hoursToMinutes(carryoverCapHours)) }) }}</p>
                                    <div class="carryover-excess-choices">
                                        <NcCheckboxRadioSwitch v-for="choice in excessChoices(emp)"
                                            :key="choice.value"
                                            type="radio"
                                            :name="'carryover-excess-' + emp.employeeId"
                                            :value="choice.value"
                                            :model-value="emp.excess"
                                            @update:model-value="setExcess(emp, $event)">
                                            {{ choice.label }} <span class="carryover-excess-hint">{{ choice.hint }}</span>
                                        </NcCheckboxRadioSwitch>
                                    </div>
                                    <NcNoteCard v-if="emp.excess === 'forfeit'" type="warning">
                                        {{ t('worktime', 'Ausbuchen ist nur zulässig, wenn Arbeitsvertrag, Tarifvertrag oder eine Betriebs- oder Dienstvereinbarung den Verfall vorsieht. Die Ausbuchung steht im Audit-Log und ist für {name} sichtbar.', { name: emp.fullName }) }}
                                    </NcNoteCard>
                                </NcNoteCard>
                            </td>
                        </tr>
                        <tr v-if="!emp.isLocked && forfeitedDays(emp) > 0" class="carryover-hint-row">
                            <td colspan="7">
                                <NcNoteCard type="warning" class="carryover-forfeit">
                                    {{ n('worktime', 'Hier verfällt {days} Urlaubstag. Das ist nur zulässig, wenn {name} im Lauf des Jahres rechtzeitig auf den Verfall hingewiesen wurde.', 'Hier verfallen {days} Urlaubstage. Das ist nur zulässig, wenn {name} im Lauf des Jahres rechtzeitig auf den Verfall hingewiesen wurde.', forfeitedDays(emp), { days: carryoverDays(forfeitedDays(emp)), name: emp.fullName }) }}
                                </NcNoteCard>
                            </td>
                        </tr>
                        </template>
                    </tbody>
                </table>
                </div>

                <NcDialog v-if="showTransferDialog"
                    :name="n('worktime', '{count} Übertrag durchführen?', '{count} Überträge durchführen?', transferQueue.length, { count: transferQueue.length })"
                    :no-close="transferringCarryovers"
                    @update:open="closeTransferDialog">
                    <p>{{ t('worktime', 'Die Werte werden ins Jahr {year} übernommen. Das ist verbindlich und lässt sich nur über „Korrektur“ ändern.', { year: carryoverYear }) }}</p>
                    <p>{{ t('worktime', 'Mitarbeitende können den Dezember {year} danach nicht mehr selbst ändern.', { year: carryoverYear - 1 }) }}</p>
                    <ul class="carryover-transfer-list">
                        <li v-for="emp in transferQueue" :key="emp.employeeId">
                            <template v-if="settlesExcess(emp) && emp.excess === 'payout'">{{ t('worktime', '{name}: Überhang {hours} h wird ausgezahlt', { name: emp.fullName, hours: excessLabel(emp) }) }}</template>
                            <template v-else-if="settlesExcess(emp)">{{ t('worktime', '{name}: Überhang {hours} h wird ausgebucht', { name: emp.fullName, hours: excessLabel(emp) }) }}</template>
                            <template v-else>{{ emp.fullName }}</template>
                        </li>
                    </ul>
                    <NcNoteCard v-if="transferQueue.some(emp => settlesExcess(emp) && emp.excess === 'forfeit')" type="warning" class="carryover-forfeit-confirm">
                        {{ t('worktime', 'Du buchst Überstunden aus. Das ist nur zulässig, wenn Arbeitsvertrag, Tarifvertrag oder eine Betriebs- oder Dienstvereinbarung den Verfall vorsieht. Mit „Übertragen“ bestätigst du das.') }}
                    </NcNoteCard>
                    <NcNoteCard v-if="transferForfeits.length > 0" type="warning">
                        <p v-for="emp in transferForfeits" :key="emp.employeeId">
                            {{ n('worktime', '{name}: {days} Urlaubstag verfällt', '{name}: {days} Urlaubstage verfallen', forfeitedDays(emp), { name: emp.fullName, days: carryoverDays(forfeitedDays(emp)) }) }}
                        </p>
                    </NcNoteCard>
                    <template #actions>
                        <NcButton variant="tertiary" :disabled="transferringCarryovers" @click="closeTransferDialog">
                            {{ t('worktime', 'Abbrechen') }}
                        </NcButton>
                        <NcButton variant="primary" :disabled="transferringCarryovers" @click="transferSelectedCarryovers">
                            {{ t('worktime', 'Übertragen') }}
                        </NcButton>
                    </template>
                </NcDialog>

                <!-- Cancel/Correction Modal -->
                <FormDialog v-if="showCancelModal"
                    label-id="wt-carryover-cancel-title"
                    :title="t('worktime', 'Übertrag korrigieren für {name}', { name: cancellingEmployee?.fullName })"
                    :hint="t('worktime', 'Der bestehende Übertrag wird storniert und durch die neuen Werte ersetzt. Beide Einträge bleiben im Audit-Log erhalten.')"
                    :error="dialogError"
                    :saving="dialogSaving"
                    @close="closeCancelModal">
                    <p v-if="cancellingEmployee?.openingBalanceCounts" class="wt-dialog__hint">
                        {{ t('worktime', 'Für dieses Jahr gilt der Anfangsbestand des Stundenkontos. Überstunden lassen sich hier nicht ändern.') }}
                    </p>
                    <div class="form-row">
                        <div v-if="!cancellingEmployee?.openingBalanceCounts" class="form-group">
                            <label for="cancel-overtime">{{ t('worktime', 'Neue Überstunden (h)') }}</label>
                            <input id="cancel-overtime" v-model="cancelForm.overtime" type="text" class="input-field">
                            <p class="field-hint">
                                {{ t('worktime', 'z. B. 12:30 oder -8') }}
                            </p>
                        </div>
                        <div class="form-group">
                            <label for="cancel-vacation">{{ t('worktime', 'Neuer Resturlaub (Tage)') }}</label>
                            <input id="cancel-vacation"
                                v-model.number="cancelForm.vacationDays"
                                type="number"
                                step="0.5"
                                min="0"
                                class="input-field">
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="cancel-reason">{{ t('worktime', 'Begründung (Pflicht)') }}</label>
                        <input id="cancel-reason" v-model="cancelForm.reason"
                            type="text"
                            :placeholder="t('worktime', 'Grund für die Korrektur')"
                            class="input-field"
                            required>
                    </div>
                    <template #actions>
                        <NcButton variant="tertiary" :disabled="dialogSaving" @click="closeCancelModal">
                            {{ t('worktime', 'Abbrechen') }}
                        </NcButton>
                        <NcButton variant="primary"
                            :disabled="!cancelForm.reason.trim() || dialogSaving"
                            @click="submitCancel">
                            {{ t('worktime', 'Stornieren & Ersetzen') }}
                        </NcButton>
                    </template>
                </FormDialog>
            </SettingsCard>

            <SettingsCard v-if="canManageEmployees"
                v-show="activeSection === 'sec-ueberstunden-auszahlung'"
                id="sec-ueberstunden-auszahlung" :name="t('worktime', 'Überstunden-Auszahlung')"
                :description="t('worktime', 'Überstunden in Geld vergüten und vom Saldo abziehen. Auszahlungen werden im Audit-Log protokolliert.')">
                <div v-if="payoutEmployees.length > 0" class="settings-table-card wt-fit">
                <table class="carryover-table wt-fit-table">
                    <thead>
                        <tr>
                            <th>{{ t('worktime', 'Mitarbeiter') }}</th>
                            <th class="text-right">{{ t('worktime', 'Saldo aktuell') }}</th>
                            <th class="text-right">{{ t('worktime', 'Ausgezahlt {year}', { year: payoutYear }) }}</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="emp in payoutEmployees" :key="emp.employeeId">
                            <td>{{ emp.fullName }}</td>
                            <td :data-label="t('worktime', 'Saldo aktuell')" class="text-right">
                                <span :class="['payout-hours', emp.saldoMinutes >= 0 ? 'value-positive' : 'value-negative']">{{ formatSignedHours(emp.saldoMinutes) }}</span>
                            </td>
                            <td :data-label="t('worktime', 'Ausgezahlt {year}', { year: payoutYear })" class="text-right">
                                <span v-if="emp.paidOutMinutes > 0">{{ formatHours(emp.paidOutMinutes) }}</span>
                                <span v-else class="value-na">–</span>
                            </td>
                            <td class="carryover-actions wt-fit-actions">
                                <NcButton variant="secondary"
                                    :disabled="emp.saldoMinutes <= 0"
                                    @click="openPayoutModal(emp)">
                                    <template #icon>
                                        <CashMultiple :size="20" />
                                    </template>
                                    {{ t('worktime', 'Auszahlen') }}
                                </NcButton>
                            </td>
                        </tr>
                    </tbody>
                </table>
                </div>

                <h3 class="payout-hist-title">{{ t('worktime', 'Auszahlungs-Historie {year}', { year: payoutYear }) }}</h3>
                <div v-if="payoutHistory.length > 0" class="settings-table-card wt-fit">
                <table class="carryover-table wt-fit-table">
                    <thead>
                        <tr>
                            <th>{{ t('worktime', 'Datum') }}</th>
                            <th>{{ t('worktime', 'Mitarbeiter') }}</th>
                            <th class="text-right">{{ t('worktime', 'Stunden') }}</th>
                            <th>{{ t('worktime', 'Notiz') }}</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="p in payoutHistory" :key="p.id">
                            <td>{{ formatDateDisplay(p.payoutDate) }}</td>
                            <td>{{ p.employeeName }}</td>
                            <td :data-label="t('worktime', 'Stunden')" class="text-right payout-hours">{{ formatHours(p.minutes) }}</td>
                            <td class="payout-note">
                                <span v-if="p.kind === 'forfeit'" class="payout-kind">{{ t('worktime', 'Ausgebucht') }}</span>
                                <span v-if="p.beforeTimeBalance" class="payout-kind">{{ t('worktime', 'Zählt nicht, vor Beginn des Stundenkontos') }}</span>
                                {{ p.note }}
                            </td>
                            <td class="carryover-actions wt-fit-actions">
                                <NcButton variant="tertiary"
                                    :aria-label="p.kind === 'forfeit' ? t('worktime', 'Ausbuchung löschen') : t('worktime', 'Auszahlung löschen')"
                                    @click="deletePayout(p)">
                                    <template #icon>
                                        <Close :size="20" />
                                    </template>
                                </NcButton>
                            </td>
                        </tr>
                    </tbody>
                </table>
                </div>
                <p v-else class="payout-hist-empty">{{ t('worktime', 'Noch keine Auszahlungen erfasst.') }}</p>

                <!-- Payout Modal -->
                <FormDialog v-if="showPayoutModal"
                    label-id="wt-payout-title"
                    :title="t('worktime', 'Überstunden auszahlen für {name}', { name: payoutTarget?.fullName })"
                    :hint="t('worktime', 'Verfügbarer Saldo: {saldo} h', { saldo: formatSignedDuration(payoutTarget?.saldoMinutes || 0) })"
                    :error="dialogError"
                    :saving="dialogSaving"
                    @close="closePayoutModal">
                    <div class="form-row">
                        <div class="form-group">
                            <label for="payout-hours">{{ t('worktime', 'Auszuzahlende Stunden') }}</label>
                            <input id="payout-hours"
                                v-model="payoutForm.hours"
                                type="text"
                                :placeholder="t('worktime', 'z. B. 8:00 oder 8,5')"
                                class="input-field">
                        </div>
                        <div class="form-group">
                            <label for="payout-date">{{ t('worktime', 'Datum') }}</label>
                            <DateField id="payout-date" v-model="payoutForm.date" :label="t('worktime', 'Datum')" />
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="payout-note">{{ t('worktime', 'Notiz / Grund (Pflicht)') }}</label>
                        <input id="payout-note" v-model="payoutForm.note"
                            type="text"
                            :placeholder="t('worktime', 'mind. 10 Zeichen, landet im Audit-Log')"
                            class="input-field">
                    </div>
                    <template #actions>
                        <NcButton variant="tertiary" :disabled="dialogSaving" @click="closePayoutModal">
                            {{ t('worktime', 'Abbrechen') }}
                        </NcButton>
                        <NcButton variant="primary" :disabled="!payoutForm.date || dialogSaving" @click="submitPayout">
                            {{ t('worktime', 'Auszahlung erfassen') }}
                        </NcButton>
                    </template>
                </FormDialog>
            </SettingsCard>

            <SettingsCard v-if="canManageEmployees"
                v-show="activeSection === 'sec-werkplus'"
                id="sec-werkplus" :name="t('worktime', 'WerkPlus')">
                <WerkPlusSettings />
            </SettingsCard>

            </div>
        </div>
    </div>
</template>

<script>
import NcLoadingIcon from '@nextcloud/vue/components/NcLoadingIcon'
import NcButton from '@nextcloud/vue/components/NcButton'
import NcSelect from '@nextcloud/vue/components/NcSelect'
import NcCheckboxRadioSwitch from '@nextcloud/vue/components/NcCheckboxRadioSwitch'
import NcDialog from '@nextcloud/vue/components/NcDialog'
import NcNoteCard from '@nextcloud/vue/components/NcNoteCard'
import SettingsCard from '../components/SettingsCard.vue'
import SettingsNav from '../components/SettingsNav.vue'
import { pickSection, sectionFromHash, writeSectionToUrl } from '../utils/settingsSection.js'
import NcDateTimePicker from '@nextcloud/vue/components/NcDateTimePicker'
import NcEmptyContent from '@nextcloud/vue/components/NcEmptyContent'
import Plus from 'vue-material-design-icons/Plus.vue'
import Account from 'vue-material-design-icons/Account.vue'
import AccountGroup from 'vue-material-design-icons/AccountGroup.vue'
import Folder from 'vue-material-design-icons/Folder.vue'
import Pencil from 'vue-material-design-icons/Pencil.vue'
import Close from 'vue-material-design-icons/Close.vue'
import CalendarBlank from 'vue-material-design-icons/CalendarBlank.vue'
import ChevronRight from 'vue-material-design-icons/ChevronRight.vue'
import ChevronDown from 'vue-material-design-icons/ChevronDown.vue'
import LockOutline from 'vue-material-design-icons/LockOutline.vue'
import KeyVariant from 'vue-material-design-icons/KeyVariant.vue'
import KeyOutline from 'vue-material-design-icons/KeyOutline.vue'
import OfficeBuilding from 'vue-material-design-icons/OfficeBuilding.vue'
import ClockCheckOutline from 'vue-material-design-icons/ClockCheckOutline.vue'
import PercentOutline from 'vue-material-design-icons/PercentOutline.vue'
import CheckDecagram from 'vue-material-design-icons/CheckDecagram.vue'
import CoffeeOutline from 'vue-material-design-icons/CoffeeOutline.vue'
import FilePdfBox from 'vue-material-design-icons/FilePdfBox.vue'
import StarOutline from 'vue-material-design-icons/StarOutline.vue'
import CalendarStar from 'vue-material-design-icons/CalendarStar.vue'
import Beach from 'vue-material-design-icons/Beach.vue'
import AccountClock from 'vue-material-design-icons/AccountClock.vue'
import SwapHorizontalBold from 'vue-material-design-icons/SwapHorizontalBold.vue'
import CashMultiple from 'vue-material-design-icons/CashMultiple.vue'
import MedicalBag from 'vue-material-design-icons/MedicalBag.vue'
import { getFilePickerBuilder, FilePickerClosed, DialogBuilder } from '@nextcloud/dialogs'
import { mapState, mapActions } from 'pinia'
import { useDepartmentsStore } from '../stores/departments.ts'
import { useEmployeesStore } from '../stores/employees.ts'
import { useHolidaysStore } from '../stores/holidays.ts'
import { usePermissionsStore } from '../stores/permissions.ts'
import { useProjectsStore } from '../stores/projects.ts'
import SettingsService from '../services/SettingsService.js'
import { belowGermanLaw as isBelowGermanLaw } from '../utils/arbzgLimits.js'
import HolidayService from '../services/HolidayService.js'
import EmployeeService from '../services/EmployeeService.js'
import DateField from '../components/DateField.vue'
import FormDialog from '../components/FormDialog.vue'
import HoursInput from '../components/HoursInput.vue'
import EmployeeForm from '../components/EmployeeForm.vue'
import EmployeeList from '../components/EmployeeList.vue'
import BetriebsferienSettings from '../components/BetriebsferienSettings.vue'
import PaidReleaseSettings from '../components/PaidReleaseSettings.vue'
import TimeSurchargeSettings from '../components/TimeSurchargeSettings.vue'
import ProjectForm from '../components/ProjectForm.vue'
import ProjectList from '../components/ProjectList.vue'
import DepartmentForm from '../components/DepartmentForm.vue'
import DepartmentList from '../components/DepartmentList.vue'
import WerkPlusSettings from '../components/WerkPlusSettings.vue'
import { showSuccessMessage, showErrorMessage, confirmAction } from '../utils/errorHandler.js'
import { showRestingAbsencesNotice } from '../utils/restingAbsences.js'
import { getCurrentYear, getLocale, formatDateISO, getMonthName, parseISODate } from '../utils/dateUtils.js'
import AbsenceService from '../services/AbsenceService.js'
import YearlyCarryoverService from '../services/YearlyCarryoverService.js'
import OvertimePayoutService from '../services/OvertimePayoutService.js'
import ReportService from '../services/ReportService.js'
import TimeEntryService from '../services/TimeEntryService.js'
import InfoIcon from '../components/InfoIcon.vue'
import WerkPlusUnlockLink from '../components/WerkPlusUnlockLink.vue'
import { getAbsenceTypeLabel } from '../utils/formatters.js'
import { formatHours, formatMinutes, formatSignedHours } from '../utils/timeUtils.js'
import { formatSignedDuration, parseSignedHours } from '../utils/duration.js'
import { carryoverActuals, carryoverDeviation, carryoverExcessHours, forfeitedVacationDays, isReplacedByOpeningBalance, formatCarryoverDays, hoursToMinutes, openRequestsByEmployee, prefilledOvertimeHours, prefilledVacationDays, wasEmployedInYear } from '../utils/carryoverActuals.js'
import { startRequest } from '../utils/latestRequest.ts'

const RANGE_CHECKED_KEYS = ['carryover_cap_hours', 'min_break_minutes_6h', 'min_break_minutes_9h', 'max_daily_hours', 'working_time_check_level', 'default_vacation_days', 'default_weekly_hours', 'default_working_days']

export default {
    name: 'SettingsView',
    components: {
        WerkPlusUnlockLink,
        InfoIcon,
        NcLoadingIcon,
        NcButton,
        NcSelect,
        NcCheckboxRadioSwitch,
        DateField,
        FormDialog,
        HoursInput,
        NcDialog,
        NcNoteCard,
        SettingsCard,
        SettingsNav,
        NcDateTimePicker,
        NcEmptyContent,
        Plus,
        Account,
        AccountGroup,
        Folder,
        Pencil,
        Close,
        CalendarBlank,
        ChevronRight,
        ChevronDown,
        LockOutline,
        WerkPlusSettings,
        CashMultiple,
        EmployeeForm,
        EmployeeList,
        BetriebsferienSettings,
        PaidReleaseSettings,
        TimeSurchargeSettings,
        ProjectForm,
        ProjectList,
        DepartmentForm,
        DepartmentList,
    },
    data() {
        return {
            loading: false,
            settings: {},
            approvalMode: 'off',
            activeSection: null,
            holidayYear: getCurrentYear(),
            showEmployeeForm: false,
            editingEmployee: null,
            showProjectForm: false,
            editingProject: null,
            showDepartmentForm: false,
            editingDepartment: null,
            availablePrincipals: [],
            hrManagers: [],
            previousHrManagers: [],
            // PDF-Archiv-Status (#323)
            archiveStatus: { configured: false, pending: 0, failed: 0, jobs: [] },
            archiveLoading: false,
            archiveRetryingId: null,
            // Holiday management
            holidays: [],
            loadingHolidays: false,
            selectedHolidayStateFilter: null,
            showHolidayForm: false,
            editingHoliday: null,
            holidayFormData: {
                date: null,
                name: '',
                federalStates: [],
                scope: 1.0,
            },
            scopeOptions: [
                { id: 1.0, label: this.t('worktime', 'Ganzer Tag') },
                { id: 0.5, label: this.t('worktime', 'Halber Tag') },
            ],
            // Grouped holiday view
            expandedGroups: [],
            // Yearly carryover
            carryoverYear: getCurrentYear(),
            carryoverEmployees: [],
            carryoverSourceYearStatus: null,
            carryoverLoadedYear: null,
            showTransferDialog: false,
            transferringCarryovers: false,
            transferQueue: [],
            transferYear: null,
            showCancelModal: false,
            cancellingEmployee: null,
            cancelForm: {
                overtime: '',
                vacationDays: 0,
                reason: '',
            },
            // Overtime payout (#401)
            payoutYear: getCurrentYear(),
            payoutEmployees: [],
            payoutHistory: [],
            showPayoutModal: false,
            payoutTarget: null,
            payoutForm: {
                hours: '',
                date: formatDateISO(new Date()),
                note: '',
            },
            dialogError: '',
            dialogSaving: false,
        }
    },
    computed: {
        ...mapState(usePermissionsStore, ['canManageSettings', 'canManageHolidays', 'canManageEmployees', 'canManageProjects', 'punchOnlyLicensed', 'monthCloseLicensed', 'projectBudgetLicensed', 'carryoverCapLicensed']),
        carryoverCapHours() {
            const raw = this.settings.carryover_cap_hours
            if (!this.carryoverCapLicensed || raw === '' || raw === null || raw === undefined) return null
            const hours = Number(raw)
            return Number.isFinite(hours) && hours >= 0 ? hours : null
        },
        vacationRulesHint() {
            const fromYear = Number(this.settings.vacation_rules_from_year)
            const year = fromYear > 0 ? fromYear : new Date().getFullYear()
            return this.t('worktime', 'Gilt für alle Jahre ab {year}.', { year })
        },
        archiveFailedJobs() {
            return (this.archiveStatus.jobs || []).filter(j => j.status === 'failed')
        },
        archiveDoneJobs() {
            return (this.archiveStatus.jobs || []).filter(j => j.status === 'completed').slice(0, 5)
        },
        ...mapState(useHolidaysStore, ['federalStates']),
        ...mapState(useEmployeesStore, { employees: 'employees' }),
        ...mapState(useProjectsStore, { allProjects: 'projects' }),
        ...mapState(useDepartmentsStore, { allDepartments: 'departments' }),
        selectableCarryovers() {
            return this.carryoverEmployees.filter(emp => this.isCarryoverSelectable(emp))
        },
        selectedCarryovers() {
            return this.selectableCarryovers.filter(emp => emp.selected)
        },
        allCarryoversSelected() {
            return this.selectableCarryovers.length > 0 && this.selectedCarryovers.length === this.selectableCarryovers.length
        },
        transferForfeits() {
            return this.transferQueue.filter(emp => this.forfeitedDays(emp) > 0)
        },
        carryoverYearOptions() {
            const current = getCurrentYear()
            const years = []
            for (let y = current - 3; y <= current + 1; y++) {
                years.push(y)
            }
            return years
        },
        federalStateOptions() {
            return Object.entries(this.federalStates).map(([id, label]) => ({ id, label }))
        },
        timezoneOptions() {
            let zones
            try {
                zones = Intl.supportedValuesOf('timeZone')
            } catch {
                zones = ['Europe/Berlin', 'Europe/Vienna', 'Europe/Zurich']
            }
            if (!zones.includes('UTC')) zones = [...zones, 'UTC']
            return [
                { id: '', label: this.t('worktime', 'Automatisch (Server-Standard, sonst Europe/Berlin)') },
                ...zones.map(z => ({ id: z, label: z })),
            ]
        },
        selectedTimezone: {
            get() {
                const current = this.settings.timezone || ''
                return this.timezoneOptions.find(o => o.id === current) || { id: current, label: current }
            },
            set(value) {
                this.settings.timezone = value?.id || ''
            },
        },
        selectedFederalState: {
            get() {
                return this.federalStateOptions.find(s => s.id === this.settings.default_federal_state) || null
            },
            set(value) {
                this.settings.default_federal_state = value?.id || 'BY'
            },
        },
        principalOptions() {
            return this.availablePrincipals.map(p => ({
                id: p.id,
                label: p.label,
                sublabel: p.sublabel,
                type: p.type,
            }))
        },
        selectedHrManagers: {
            get() {
                return this.hrManagers
                    .map(id => this.principalOptions.find(p => p.id === id))
                    .filter(p => p !== undefined)
            },
            set(value) {
                this.hrManagers = value.map(p => p.id)
            },
        },
        holidayStateFilterOptions() {
            return [
                { id: null, label: this.t('worktime', 'Alle Bundesländer') },
                ...this.federalStateOptions,
            ]
        },
        filteredHolidays() {
            if (!this.selectedHolidayStateFilter || !this.selectedHolidayStateFilter.id) {
                return this.holidays
            }
            return this.holidays.filter(h => h.federalState === this.selectedHolidayStateFilter.id)
        },
        isHolidayFormValid() {
            if (!this.holidayFormData.date || !this.holidayFormData.name.trim()) {
                return false
            }
            if (!this.editingHoliday && this.holidayFormData.federalStates.length === 0) {
                return false
            }
            return true
        },
        selectedHolidayScope: {
            get() {
                return this.scopeOptions.find(s => s.id === this.holidayFormData.scope) || this.scopeOptions[0]
            },
            set(value) {
                this.holidayFormData.scope = value?.id ?? 1.0
            },
        },
        groupedHolidays() {
            const groups = {}
            for (const holiday of this.filteredHolidays) {
                const key = `${holiday.date}_${holiday.name}`
                if (!groups[key]) {
                    groups[key] = {
                        key,
                        date: holiday.date,
                        name: holiday.name,
                        scope: holiday.scope ?? 1.0,
                        isManual: holiday.isManual,
                        states: [],
                        holidays: [],
                    }
                }
                groups[key].states.push(holiday.federalState)
                groups[key].holidays.push(holiday)
                // If any holiday in the group is manual, mark the group as manual
                if (holiday.isManual) {
                    groups[key].isManual = true
                }
            }
            return Object.values(groups).sort((a, b) => a.date.localeCompare(b.date))
        },
        navGroups() {
            const group = (label, items) => ({ label, items: items.filter(i => i.visible) })
            return [
                group(this.t('worktime', 'Team'), [
                    { id: 'sec-mitarbeiter', label: this.t('worktime', 'Mitarbeiter'), icon: AccountGroup, visible: this.canManageEmployees },
                    { id: 'sec-abteilungen', label: this.t('worktime', 'Abteilungen'), icon: OfficeBuilding, visible: this.canManageEmployees },
                    { id: 'sec-projekte', label: this.t('worktime', 'Projekte'), icon: Folder, visible: this.canManageProjects },
                    { id: 'sec-berechtigungen', label: this.t('worktime', 'Berechtigungen'), icon: KeyVariant, visible: this.canManageSettings },
                ]),
                group(this.t('worktime', 'Firma'), [
                    { id: 'sec-firmendaten', label: this.t('worktime', 'Firmendaten'), icon: OfficeBuilding, visible: this.canManageSettings },
                    { id: 'sec-arbeitszeit', label: this.t('worktime', 'Arbeitszeit-Regeln'), icon: ClockCheckOutline, visible: this.canManageSettings },
                    { id: 'sec-zeitzuschlaege', label: this.t('worktime', 'Zeitzuschläge'), icon: PercentOutline, visible: this.canManageSettings },
                ]),
                group(this.t('worktime', 'Abläufe'), [
                    { id: 'sec-genehmigung', label: this.t('worktime', 'Genehmigung'), icon: CheckDecagram, visible: this.canManageSettings },
                    { id: 'sec-absenzen', label: this.t('worktime', 'Teiltages-Absenzen'), icon: MedicalBag, visible: this.canManageSettings },
                    { id: 'sec-pausen', label: this.t('worktime', 'Pausenregelung'), icon: CoffeeOutline, visible: this.canManageSettings },
                    { id: 'sec-pdf', label: this.t('worktime', 'PDF-Archiv'), icon: FilePdfBox, visible: this.canManageSettings },
                ]),
                group(this.t('worktime', 'Kalender'), [
                    { id: 'sec-betriebsferien', label: this.t('worktime', 'Betriebsferien'), icon: Beach, visible: this.canManageEmployees },
                    { id: 'sec-freistellung', label: this.t('worktime', 'Bezahlte Freistellung'), icon: AccountClock, visible: this.canManageEmployees },
                    { id: 'sec-sondertage', label: this.t('worktime', 'Sondertage'), icon: StarOutline, visible: this.canManageSettings },
                    { id: 'sec-feiertage', label: this.t('worktime', 'Feiertage'), icon: CalendarStar, visible: this.canManageHolidays },
                ]),
                group(this.t('worktime', 'Konten'), [
                    { id: 'sec-jahresuebertrag', label: this.t('worktime', 'Jahresübertrag'), icon: SwapHorizontalBold, visible: this.canManageEmployees },
                    { id: 'sec-ueberstunden-auszahlung', label: this.t('worktime', 'Überstunden-Auszahlung'), icon: CashMultiple, visible: this.canManageEmployees },
                ]),
                group(this.t('worktime', 'Lizenz'), [
                    { id: 'sec-werkplus', label: this.t('worktime', 'WerkPlus'), icon: KeyOutline, visible: this.canManageEmployees },
                ]),
            ]
        },
        availableSectionIds() {
            return this.navGroups.flatMap(g => g.items.map(i => i.id))
        },
    },
    created() {
        // Standard-Bundesland (#337): Feiertags-Filter vorbelegen, sobald sowohl
        // die Firmen-Einstellungen als auch die Bundesland-Labels geladen sind.
        Promise.all([
            this.loadSettings(),
            useHolidaysStore().fetchFederalStates(),
        ]).then(() => {
            const defaultState = this.settings.default_federal_state
            if (defaultState && !this.selectedHolidayStateFilter) {
                this.selectedHolidayStateFilter = this.holidayStateFilterOptions
                    .find(o => o.id === defaultState) || null
            }
        })
        if (this.canManageEmployees) {
            useEmployeesStore().fetchEmployees()
            this.fetchDepartments(true)
        }
        if (this.canManageSettings) {
            this.loadHrManagers()
            this.loadArchiveStatus()
        }
        if (this.canManageHolidays) {
            this.loadHolidays()
        }
        if (this.canManageProjects) {
            this.fetchProjects(true)
        }
        if (this.canManageEmployees) {
            this.loadCarryovers()
            this.loadPayouts()
        }
        this.initActiveSection()
    },
    watch: {
        availableSectionIds: {
            immediate: false,
            handler(ids) {
                this.activeSection = pickSection(sectionFromHash(window.location.hash), ids, this.activeSection)
            },
        },
    },
    methods: {
        belowGermanLaw(key, value) {
            return isBelowGermanLaw(key, value)
        },
        formatHours,
        formatMinutes,
        formatSignedDuration,
        formatSignedHours,
        hoursToMinutes,
        ...mapActions(useHolidaysStore, ['generateAllHolidays']),
        ...mapActions(useProjectsStore, ['fetchProjects', 'deleteProject']),
        ...mapActions(useDepartmentsStore, ['fetchDepartments', 'deleteDepartment']),
        archiveMonthLabel(month) {
            return getMonthName(month)
        },
        archiveDate(iso) {
            if (!iso) return ''
            try {
                return new Date(iso).toLocaleString(getLocale(), { dateStyle: 'short', timeStyle: 'short' })
            } catch {
                return ''
            }
        },
        async loadArchiveStatus() {
            this.archiveLoading = true
            try {
                const status = await TimeEntryService.getArchiveStatus()
                if (status) {
                    this.archiveStatus = status
                }
            } catch (e) {
                console.error('Failed to load archive status:', e)
            } finally {
                this.archiveLoading = false
            }
        },
        async retryArchiveJob(job) {
            this.archiveRetryingId = job.id
            try {
                await TimeEntryService.retryArchive(job.id)
                showSuccessMessage(this.t('worktime', 'Archivierung wird erneut versucht'))
                await this.loadArchiveStatus()
            } catch (e) {
                console.error('Failed to retry archive job:', e)
                showErrorMessage(this.t('worktime', 'Erneuter Versuch fehlgeschlagen'))
            } finally {
                this.archiveRetryingId = null
            }
        },
        setActiveSection(id) {
            this.activeSection = id
            writeSectionToUrl('/settings', id)
        },
        initActiveSection() {
            this.activeSection = pickSection(sectionFromHash(window.location.hash), this.availableSectionIds)
        },
        async loadSettings() {
            this.loading = true
            try {
                const settings = await SettingsService.getAll()
                // Convert string booleans
                this.settings = {
                    ...settings,
                    require_project: settings.require_project === '1',
                    require_description: settings.require_description === '1',
                    allow_future_entries: settings.allow_future_entries === '1',
                    approval_required: settings.approval_required === '1',
                    month_self_close: settings.month_self_close === '1',
                    bavaria_assumption_day: settings.bavaria_assumption_day !== '0',
                    vacation_burlg: settings.vacation_burlg !== '0',
                    vacation_rounding: ['up', 'half', 'none'].includes(settings.vacation_rounding) ? settings.vacation_rounding : 'up',
                    punch_only: settings.punch_only === '1',
                    approved_absence_self_change: settings.approved_absence_self_change !== '0',
                    // #625/#626: Teiltages-Absenzen- und Notarbeit-Schalter.
                    hourly_sick_enabled: settings.hourly_sick_enabled === '1',
                    emergency_work_enabled: settings.emergency_work_enabled === '1',
                    emergency_work_requires_approval: settings.emergency_work_requires_approval === '1',
                    // #569: 'none' | 'half' | 'full'; legacy booleans normalised.
                    christmas_eve_half_day: this.specialDayMode(settings.christmas_eve_half_day),
                    new_years_eve_half_day: this.specialDayMode(settings.new_years_eve_half_day),
                }
                this.approvalMode = this.deriveApprovalMode()
            } catch (error) {
                console.error('Failed to load settings:', error)
            } finally {
                this.loading = false
            }
        },
        async saveSetting(key) {
            try {
                await SettingsService.update(key, String(this.settings[key] ?? ''))
                showSuccessMessage(this.t('worktime', 'Einstellung gespeichert'))
            } catch (error) {
                showErrorMessage(error.message, error)
                if (RANGE_CHECKED_KEYS.includes(key)) {
                    await this.loadSettings()
                }
            }
        },
        async saveSettingBool(key) {
            try {
                await SettingsService.update(key, this.settings[key] ? '1' : '0')
                showSuccessMessage(this.t('worktime', 'Einstellung gespeichert'))
            } catch (error) {
                showErrorMessage(error.message, error)
            }
        },
        // #569: normalise a special-day setting value to a mode string, still
        // reading the legacy boolean ('1' = half, '0'/empty = none).
        specialDayMode(value) {
            if (value === 'full') return 'full'
            if (value === 'half' || value === '1') return 'half'
            return 'none'
        },
        deriveApprovalMode() {
            if (this.settings.month_self_close && this.monthCloseLicensed) return 'self_close'
            return this.settings.approval_required ? 'approval' : 'off'
        },
        selectApprovalMode(mode) {
            if (mode === this.approvalMode) return
            if (mode === 'self_close') {
                this.applyApprovalMode(mode)
                return
            }
            const enable = mode === 'approval'
            const title = enable
                ? this.t('worktime', 'Genehmigung aktivieren')
                : this.t('worktime', 'Genehmigung deaktivieren')
            const message = enable
                ? this.t('worktime', 'Ab jetzt müssen Zeiten eingereicht und durch Vorgesetzte freigegeben werden.')
                : this.t('worktime', 'Der Freigabe-Schritt entfällt für alle Mitarbeitenden. Erfasste Zeiten gelten dann direkt. Bereits genehmigte Einträge bleiben gesperrt und können im Aus-Modus nicht mehr aufgemacht werden.')

            const dialog = new DialogBuilder()
                .setName(title)
                .setText(message)
                .setButtons([
                    {
                        label: this.t('worktime', 'Abbrechen'),
                        variant: 'secondary',
                        callback: () => {},
                    },
                    {
                        label: this.t('worktime', 'Fortfahren'),
                        variant: 'primary',
                        callback: () => {
                            this.applyApprovalMode(mode)
                        },
                    },
                ])
                .build()

            dialog.show().catch(() => {})
        },
        async applyApprovalMode(mode) {
            const previous = {
                mode: this.approvalMode,
                approval: this.settings.approval_required,
                selfClose: this.settings.month_self_close,
            }
            this.approvalMode = mode
            try {
                if (mode === 'self_close') {
                    this.settings.month_self_close = true
                    await SettingsService.update('month_self_close', '1')
                } else {
                    this.settings.month_self_close = false
                    this.settings.approval_required = mode === 'approval'
                    await SettingsService.updateMultiple({
                        month_self_close: '0',
                        approval_required: mode === 'approval' ? '1' : '0',
                    })
                }
                await usePermissionsStore().fetchPermissions()
                usePermissionsStore().setApprovalRequired(this.settings.approval_required && !usePermissionsStore().monthCloseActive)
                showSuccessMessage(this.t('worktime', 'Einstellung gespeichert'))
            } catch (error) {
                this.approvalMode = previous.mode
                this.settings.approval_required = previous.approval
                this.settings.month_self_close = previous.selfClose
                showErrorMessage(error.message, error)
            }
        },
        generateHolidays() {
            const dialog = new DialogBuilder()
                .setName(this.t('worktime', 'Feiertage neu erstellen'))
                .setText(this.t('worktime', 'Die automatisch erzeugten Feiertage für {year} werden für alle Bundesländer neu erstellt. Manuell angelegte Feiertage bleiben erhalten. Mit "Eigene Änderungen behalten" bleiben bearbeitete und gelöschte Feiertage so, wie sie festgelegt wurden. Mit "Auf automatischen Stand zurücksetzen" werden sie wieder so erzeugt, wie die Feiertagstabelle sie vorsieht.', { year: this.holidayYear }))
                .setButtons([
                    {
                        label: this.t('worktime', 'Abbrechen'),
                        variant: 'secondary',
                        callback: () => {},
                    },
                    {
                        label: this.t('worktime', 'Auf automatischen Stand zurücksetzen'),
                        variant: 'secondary',
                        callback: () => {
                            this.runGenerateHolidays('reset')
                        },
                    },
                    {
                        label: this.t('worktime', 'Eigene Änderungen behalten'),
                        variant: 'primary',
                        callback: () => {
                            this.runGenerateHolidays('keep')
                        },
                    },
                ])
                .build()

            dialog.show().catch(() => {})
        },
        async runGenerateHolidays(mode = 'keep') {
            try {
                const result = await this.generateAllHolidays(this.holidayYear, mode)
                showSuccessMessage(
                    this.t('worktime', '{count} Feiertage für {year} generiert', {
                        count: result.totalHolidays,
                        year: this.holidayYear,
                    })
                )
                await this.loadHolidays()
            } catch (error) {
                showErrorMessage(error.message)
            }
        },
        openNewEmployeeForm() {
            this.editingEmployee = null
            this.showEmployeeForm = true
        },
        editEmployee(employee) {
            this.editingEmployee = employee
            this.showEmployeeForm = true
        },
        startCorrection(employee) {
            // Enter HR correction mode for this employee and open the tracking view.
            usePermissionsStore().startCorrection({
                employeeId: employee.id,
                employeeName: employee.fullName,
            })
            this.$router.push('/tracking').catch(() => {})
        },
        closeEmployeeForm() {
            this.showEmployeeForm = false
            this.editingEmployee = null
        },
        // Profiländerung im offenen Formular: Liste sofort aktualisieren (#890)
        onScheduleUpdated() {
            useEmployeesStore().fetchEmployees()
        },
        async onBalanceStartUpdated() {
            await useEmployeesStore().fetchEmployees()
            this.loadCarryovers()
            this.loadPayouts()
        },
        async onEmployeeSaved() {
            const wasEditing = !!this.editingEmployee
            this.closeEmployeeForm()
            await useEmployeesStore().fetchEmployees()
            await usePermissionsStore().fetchPermissions()
            showSuccessMessage(
                wasEditing
                    ? this.t('worktime', 'Mitarbeiter aktualisiert')
                    : this.t('worktime', 'Mitarbeiter erstellt')
            )
        },
        async handleSetResting({ employee, reason, restingFrom, done }) {
            try {
                const result = await EmployeeService.setResting(employee.id, true, reason || null, restingFrom || null)
                await useEmployeesStore().fetchEmployees(true)
                done()
                showSuccessMessage(this.t('worktime', 'Mitarbeiter ruhend gesetzt'))
                showRestingAbsencesNotice(result?.restingAbsences)
            } catch (error) {
                done(error.message)
            }
        },
        async handleReactivate({ employee, restingUntil, done }) {
            try {
                const result = await EmployeeService.setResting(employee.id, false, null, null, restingUntil || null)
                await useEmployeesStore().fetchEmployees(true)
                done()
                showSuccessMessage(this.t('worktime', 'Mitarbeiter reaktiviert'))
                showRestingAbsencesNotice(result?.restingAbsences)
            } catch (error) {
                done(error.message)
            }
        },
        openNewProjectForm() {
            this.editingProject = null
            this.showProjectForm = true
        },
        editProject(project) {
            this.editingProject = project
            this.showProjectForm = true
        },
        closeProjectForm() {
            this.showProjectForm = false
            this.editingProject = null
        },
        async onProjectSaved() {
            this.closeProjectForm()
            await this.fetchProjects(true)
        },
        async handleDeleteProject(project) {
            try {
                await this.deleteProject(project.id)
                showSuccessMessage(this.t('worktime', 'Projekt gelöscht'))
            } catch (error) {
                showErrorMessage(error.message)
            }
        },
        openNewDepartmentForm() {
            this.editingDepartment = null
            this.showDepartmentForm = true
        },
        editDepartment(department) {
            this.editingDepartment = department
            this.showDepartmentForm = true
        },
        closeDepartmentForm() {
            this.showDepartmentForm = false
            this.editingDepartment = null
        },
        async onDepartmentSaved() {
            this.closeDepartmentForm()
            await this.fetchDepartments(true)
        },
        async handleDeleteDepartment(department) {
            try {
                await this.deleteDepartment(department.id)
                showSuccessMessage(this.t('worktime', 'Abteilung gelöscht'))
                // Members lost their assignment server-side; refresh the list.
                await useEmployeesStore().fetchEmployees()
            } catch (error) {
                showErrorMessage(error.message)
            }
        },
        async loadHrManagers() {
            try {
                const [principals, managers] = await Promise.all([
                    SettingsService.getAvailablePrincipals(),
                    SettingsService.getHrManagers(),
                ])
                this.availablePrincipals = principals
                this.hrManagers = managers
                this.previousHrManagers = [...managers]
            } catch (error) {
                console.error('Failed to load HR managers:', error)
            }
        },
        saveHrManagers() {
            const removed = this.previousHrManagers.filter(id => !this.hrManagers.includes(id))
            if (removed.length === 0) {
                this.persistHrManagers()
                return
            }

            const names = removed
                .map(id => this.principalOptions.find(p => p.id === id)?.label || id)
                .join(', ')

            const text = removed.length === 1
                ? this.t('worktime', '{names} verliert damit die HR-Manager-Rechte (Mitarbeiter verwalten, Zeiten genehmigen). Fortfahren?', { names })
                : this.t('worktime', '{names} verlieren damit die HR-Manager-Rechte (Mitarbeiter verwalten, Zeiten genehmigen). Fortfahren?', { names })

            const dialog = new DialogBuilder()
                .setName(this.t('worktime', 'HR-Manager entfernen'))
                .setText(text)
                .setButtons([
                    {
                        label: this.t('worktime', 'Abbrechen'),
                        variant: 'secondary',
                        callback: () => {
                            this.hrManagers = [...this.previousHrManagers]
                        },
                    },
                    {
                        label: this.t('worktime', 'Entfernen'),
                        variant: 'error',
                        callback: () => {
                            this.persistHrManagers()
                        },
                    },
                ])
                .build()

            dialog.show().catch(() => {
                this.hrManagers = [...this.previousHrManagers]
            })
        },
        async persistHrManagers() {
            try {
                await SettingsService.setHrManagers(this.hrManagers)
                this.previousHrManagers = [...this.hrManagers]
                showSuccessMessage(this.t('worktime', 'HR-Manager gespeichert'))
            } catch (error) {
                showErrorMessage(error.message)
                this.hrManagers = [...this.previousHrManagers]
            }
        },
        async openFolderPicker() {
            try {
                const path = await getFilePickerBuilder(this.t('worktime', 'Archiv-Ordner auswählen'))
                    .setMultiSelect(false)
                    .setMimeTypeFilter(['httpd/unix-directory'])
                    .allowDirectories(true)
                    .addButton({
                        label: this.t('worktime', 'Auswählen'),
                        variant: 'primary',
                        callback: () => {},
                    })
                    .build()
                    .pick()
                if (path) {
                    this.settings.pdf_archive_path = path
                    await this.saveSetting('pdf_archive_path')
                }
            } catch (error) {
                // Schliessen ohne Auswahl ist kein Fehler
                if (!(error instanceof FilePickerClosed)) {
                    console.error('Folder picker error:', error)
                }
            }
        },
        // Holiday management methods
        async loadHolidays() {
            const isNewest = startRequest(this, 'holidays')
            this.loadingHolidays = true
            try {
                const holidays = await HolidayService.getByYear(this.holidayYear)
                if (isNewest()) this.holidays = holidays
            } catch (error) {
                console.error('Failed to load holidays:', error)
                if (isNewest()) this.holidays = []
            } finally {
                if (isNewest()) this.loadingHolidays = false
            }
        },
        filterHolidays() {
            // filteredHolidays is a computed property, so this just triggers reactivity
        },
        formatDate(dateStr) {
            if (!dateStr) return ''
            const date = parseISODate(dateStr)
            return date.toLocaleDateString(getLocale(), { day: '2-digit', month: '2-digit', year: 'numeric' })
        },
        openHolidayForm(holiday) {
            this.editingHoliday = holiday
            if (holiday) {
                this.holidayFormData = {
                    date: parseISODate(holiday.date),
                    name: holiday.name,
                    federalStates: [holiday.federalState],
                    scope: holiday.scope ?? 1.0,
                }
            } else {
                this.holidayFormData = {
                    date: null,
                    name: '',
                    federalStates: Object.keys(this.federalStates),
                    scope: 1.0,
                }
            }
            this.dialogError = ''
            this.showHolidayForm = true
        },
        closeHolidayForm() {
            this.showHolidayForm = false
            this.editingHoliday = null
        },
        selectAllStates() {
            this.holidayFormData.federalStates = Object.keys(this.federalStates)
        },
        deselectAllStates() {
            this.holidayFormData.federalStates = []
        },
        toggleState(stateId, checked) {
            if (checked) {
                if (!this.holidayFormData.federalStates.includes(stateId)) {
                    this.holidayFormData.federalStates.push(stateId)
                }
            } else {
                this.holidayFormData.federalStates = this.holidayFormData.federalStates.filter(s => s !== stateId)
            }
        },
        async saveHoliday() {
            if (this.dialogSaving) return
            this.dialogError = ''
            this.dialogSaving = true
            try {
                // formatDateISO nutzt lokale Datumsteile statt UTC → kein -1-Tag-Shift in UTC+x (#273).
                const dateStr = this.holidayFormData.date instanceof Date
                    ? formatDateISO(this.holidayFormData.date)
                    : this.holidayFormData.date

                if (this.editingHoliday) {
                    // Check if editing a group (multiple holidays)
                    const holidayIds = this.editingHoliday.groupHolidayIds || [this.editingHoliday.id]
                    for (const id of holidayIds) {
                        await HolidayService.update(id, {
                            date: dateStr,
                            name: this.holidayFormData.name,
                            scope: this.holidayFormData.scope,
                        })
                    }
                    showSuccessMessage(
                        this.t('worktime', '{count} Feiertag(e) aktualisiert', { count: holidayIds.length })
                    )
                } else {
                    await HolidayService.create({
                        date: dateStr,
                        name: this.holidayFormData.name,
                        federalStates: this.holidayFormData.federalStates,
                        scope: this.holidayFormData.scope,
                    })
                    showSuccessMessage(this.t('worktime', 'Feiertag erstellt'))
                }
                this.closeHolidayForm()
            } catch (error) {
                this.dialogError = error.message
            } finally {
                this.dialogSaving = false
            }
            if (!this.dialogError) await this.loadHolidays()
        },
        toggleGroupExpand(key) {
            const index = this.expandedGroups.indexOf(key)
            if (index === -1) {
                this.expandedGroups.push(key)
            } else {
                this.expandedGroups.splice(index, 1)
            }
        },
        openHolidayGroupForm(group) {
            // For editing a group, we edit the first holiday as representative
            // User can only change date, name, scope (applied to all holidays in group)
            const firstHoliday = group.holidays[0]
            this.editingHoliday = {
                ...firstHoliday,
                // Store all holiday IDs for bulk update
                groupHolidayIds: group.holidays.map(h => h.id),
            }
            this.holidayFormData = {
                date: parseISODate(firstHoliday.date),
                name: firstHoliday.name,
                federalStates: group.states,
                scope: firstHoliday.scope ?? 1.0,
            }
            this.dialogError = ''
            this.showHolidayForm = true
        },
        async confirmDeleteHolidayGroup(group) {
            const message = this.n('worktime', 'Möchtest du den Feiertag "{name}" (%n Bundesland) wirklich löschen?', 'Möchtest du den Feiertag "{name}" (%n Bundesländer) wirklich löschen?', group.states.length, { name: group.name })

            const dialog = new DialogBuilder()
                .setName(this.t('worktime', 'Feiertag löschen'))
                .setText(message)
                .setButtons([
                    {
                        label: this.t('worktime', 'Abbrechen'),
                        variant: 'secondary',
                        callback: () => {},
                    },
                    {
                        label: this.t('worktime', 'Löschen'),
                        variant: 'error',
                        callback: async () => {
                            await this.deleteHolidayGroup(group)
                        },
                    },
                ])
                .build()

            dialog.show().catch(() => {})
        },
        async deleteHolidayGroup(group) {
            if (!group) return
            try {
                // Delete all holidays in the group
                for (const holiday of group.holidays) {
                    await HolidayService.delete(holiday.id)
                }
                showSuccessMessage(
                    this.t('worktime', '{count} Feiertag(e) gelöscht', {
                        count: group.holidays.length,
                    })
                )
                await this.loadHolidays()
            } catch (error) {
                showErrorMessage(error.message)
            }
        },

        // Yearly Carryover
        async loadCarryovers() {
            const isNewest = startRequest(this, 'carryovers')
            if (this.carryoverLoadedYear !== this.carryoverYear) {
                // The rows save themselves, so those of another year must not stay editable.
                this.carryoverEmployees = []
                this.carryoverSourceYearStatus = null
            }
            try {
                const sourceYear = this.carryoverYear - 1
                const [carryovers, teamYearData, pendingAbsences] = await Promise.all([
                    YearlyCarryoverService.getByYear(this.carryoverYear),
                    ReportService.getTeamYear(sourceYear),
                    // The server refuses the transfer anyway, so the table stays usable without this list.
                    AbsenceService.getPending().catch((error) => {
                        console.error('Failed to load open requests:', error)
                        return []
                    }),
                ])

                if (!isNewest()) return

                const openRequests = openRequestsByEmployee(pendingAbsences, sourceYear)
                const carryoverMap = {}
                ;(carryovers || []).forEach(c => { carryoverMap[c.employeeId] = c })

                const realDataMap = {}
                ;(teamYearData || []).forEach(r => {
                    realDataMap[r.employee.id] = r.months?.some(m =>
                        m.status === 'submitted' || m.status === 'approved' || m.status === 'rejected') || false
                })

                // Build actuals from team-year report
                const actualsMap = {}
                ;(teamYearData || []).forEach(r => {
                    actualsMap[r.employee.id] = carryoverActuals(r)
                })

                // Year closed status — only for employees with real data
                let allClosed = true
                let hasAnyRealData = false
                ;(teamYearData || []).forEach(r => {
                    if (realDataMap[r.employee.id]) {
                        hasAnyRealData = true
                        r.months?.forEach(m => {
                            if (m.overtimeMinutes !== null && m.status !== 'approved') {
                                allClosed = false
                            }
                        })
                    }
                })
                this.carryoverSourceYearStatus = hasAnyRealData ? (allClosed ? 'closed' : 'open') : null

                const keepSelection = this.carryoverLoadedYear === this.carryoverYear
                const previouslySelected = new Set(keepSelection
                    ? this.carryoverEmployees.filter(e => e.selected).map(e => e.employeeId)
                    : [])
                this.carryoverLoadedYear = this.carryoverYear
                this.carryoverEmployees = this.employees.map(emp => {
                    const existing = carryoverMap[emp.id]
                    const wasActive = wasEmployedInYear(emp, sourceYear) && emp.id in actualsMap
                    const actuals = actualsMap[emp.id] || {}
                    const openingBalanceCounts = isReplacedByOpeningBalance(emp, this.carryoverYear)
                    const overtimeHours = openingBalanceCounts ? existing?.overtimeHours ?? 0 : prefilledOvertimeHours(existing, actuals, wasActive)
                    const vacationDays = prefilledVacationDays(existing, actuals, wasActive)
                    const note = existing ? (existing.note || '') : ''
                    return {
                        employeeId: emp.id,
                        carryoverId: existing ? existing.id : null,
                        fullName: `${emp.firstName} ${emp.lastName}`,
                        overtimeHours,
                        openingBalanceCounts,
                        sourceHasOpeningBalance: sourceYear === Number(emp.timeBalanceStartDate?.slice(0, 4)),
                        timeBalanceStartDate: emp.timeBalanceStartDate,
                        vacationDays,
                        note,
                        isLocked: existing ? existing.isLocked : false,
                        wasActive,
                        actualOvertimeHours: wasActive ? (actuals.overtimeEndHours ?? null) : null,
                        actualVacationRemaining: wasActive ? (actuals.vacationEndDays ?? null) : null,
                        breakdown: actuals,
                        openRequests: openRequests.get(emp.id) || [],
                        expanded: false,
                        excess: null,
                        excessFor: null,
                        selected: previouslySelected.has(emp.id),
                        hasValues: existing
                            ? !!(existing.overtimeMinutes !== 0 || existing.vacationDays !== 0 || existing.note)
                            : overtimeHours !== 0 || vacationDays !== 0,
                    }
                })
            } catch (error) {
                console.error('Failed to load carryovers:', error)
                if (isNewest()) showErrorMessage(error.message || this.t('worktime', 'Fehler beim Laden'))
            }
        },
        async autoSaveCarryover(emp) {
            if (emp.excess && emp.excessFor !== emp.overtimeHours) {
                emp.excess = null
            }
            try {
                const result = await YearlyCarryoverService.upsert(
                    emp.employeeId,
                    this.carryoverLoadedYear,
                    Math.round((emp.overtimeHours || 0) * 60),
                    emp.vacationDays || 0,
                    emp.note || null,
                )
                emp.carryoverId = result.id
                emp.hasValues = !!(result.overtimeMinutes !== 0 || result.vacationDays !== 0 || result.note)
                if (!emp.hasValues) emp.selected = false
            } catch (error) {
                showErrorMessage(error.message)
            }
        },
        isCarryoverSelectable(emp) {
            return !emp.isLocked && emp.hasValues && emp.openRequests.length === 0 && !this.needsExcessDecision(emp)
        },
        requestLabel(request) {
            const start = this.formatDateDisplay(request.startDate)
            const end = this.formatDateDisplay(request.endDate)
            return `${getAbsenceTypeLabel(request.type)} ${start === end ? start : `${start} – ${end}`}`
        },
        excessHours(emp) {
            return emp.openingBalanceCounts ? 0 : carryoverExcessHours(emp.overtimeHours, this.carryoverCapHours)
        },
        needsExcessDecision(emp) {
            return !emp.isLocked && this.excessHours(emp) > 0 && !emp.excess
        },
        settlesExcess(emp) {
            return this.excessHours(emp) > 0 && (emp.excess === 'payout' || emp.excess === 'forfeit')
        },
        setExcess(emp, value) {
            emp.excess = value
            emp.excessFor = emp.overtimeHours
        },
        excessChoices(emp) {
            return [
                { value: 'carry', label: this.t('worktime', 'Übertragen'), hint: this.t('worktime', 'Grenze für {name} nicht anwenden', { name: emp.fullName }) },
                { value: 'payout', label: this.t('worktime', 'Auszahlen'), hint: this.t('worktime', 'legt eine Auszahlung zum 31.12.{year} an', { year: this.carryoverYear - 1 }) },
                { value: 'forfeit', label: this.t('worktime', 'Ausbuchen'), hint: this.t('worktime', 'die Stunden entfallen') },
            ]
        },
        selectAllCarryovers(value) {
            this.selectableCarryovers.forEach(emp => { emp.selected = value })
        },
        openTransferDialog() {
            this.transferQueue = [...this.selectedCarryovers]
            this.transferYear = this.carryoverLoadedYear
            this.showTransferDialog = true
        },
        closeTransferDialog() {
            if (!this.transferringCarryovers) this.showTransferDialog = false
        },
        async transferCarryover(emp, year) {
            try {
                const saved = await YearlyCarryoverService.upsert(
                    emp.employeeId,
                    year,
                    Math.round((emp.overtimeHours || 0) * 60),
                    emp.vacationDays || 0,
                    emp.note || null,
                )
                emp.carryoverId = saved.id
                if (this.excessHours(emp) > 0) {
                    await YearlyCarryoverService.lock(saved.id, emp.excess, emp.excess === 'forfeit')
                } else {
                    await YearlyCarryoverService.lock(saved.id)
                }
                emp.isLocked = true
                emp.selected = false
                return null
            } catch (error) {
                console.error('Failed to transfer carryover:', error)
                return error.message || String(error)
            }
        },
        async carryoversWithChangedBalance(queue, year) {
            const rows = await ReportService.getTeamYear(year - 1)
            const current = new Map((rows || []).map(r => [r.employee.id, carryoverActuals(r)]))
            return new Set(queue.filter(emp => {
                if (!emp.wasActive) return false
                const actuals = current.get(emp.employeeId) || {}
                return (!emp.openingBalanceCounts && (actuals.overtimeEndHours ?? null) !== emp.actualOvertimeHours)
                    || (actuals.vacationEndDays ?? null) !== emp.actualVacationRemaining
            }))
        },
        async transferSelectedCarryovers() {
            if (this.transferringCarryovers) return
            this.transferringCarryovers = true
            const queue = this.transferQueue
            const settled = queue.some(emp => this.settlesExcess(emp))
            const failed = []
            let changed
            let pending
            try {
                // Checked before saving: a refused transfer must not leave outdated values behind as a draft.
                pending = openRequestsByEmployee(await AbsenceService.getPending(), this.transferYear - 1)
                changed = await this.carryoversWithChangedBalance(queue, this.transferYear)
                for (const emp of queue) {
                    let reason
                    if (pending.has(emp.employeeId)) {
                        reason = this.t('worktime', 'Erst über offene Anträge entscheiden')
                    } else if (changed.has(emp)) {
                        reason = this.t('worktime', 'Der Stand hat sich geändert, bitte Stand und Übertrag prüfen')
                    } else {
                        reason = await this.transferCarryover(emp, this.transferYear)
                    }
                    if (reason !== null) failed.push(`${emp.fullName} (${reason})`)
                }
            } catch (error) {
                showErrorMessage(this.t('worktime', 'Nicht übertragen: {names}', { names: error.message }))
                this.showTransferDialog = false
                return
            } finally {
                this.transferringCarryovers = false
            }
            this.showTransferDialog = false
            const done = queue.length - failed.length
            if (done > 0) {
                showSuccessMessage(this.n('worktime', '{count} Übertrag durchgeführt', '{count} Überträge durchgeführt', done, { count: done }))
            }
            if (failed.length > 0) {
                showErrorMessage(this.t('worktime', 'Nicht übertragen: {names}', { names: failed.join(', ') }))
            }
            changed.forEach(emp => { emp.selected = false })
            if (settled) {
                await Promise.all([this.loadCarryovers(), this.loadPayouts()])
            } else if (changed.size > 0 || queue.some(emp => pending.has(emp.employeeId))) {
                await this.loadCarryovers()
            }
        },
        openCancelModal(emp) {
            this.cancellingEmployee = emp
            this.cancelForm = {
                overtime: formatSignedDuration(hoursToMinutes(emp.overtimeHours)),
                vacationDays: emp.vacationDays,
                reason: '',
            }
            this.dialogError = ''
            this.showCancelModal = true
        },
        closeCancelModal() {
            this.showCancelModal = false
            this.cancellingEmployee = null
        },
        async submitCancel() {
            if (this.dialogSaving || !this.cancellingEmployee?.carryoverId) return
            const minutes = parseSignedHours(this.cancelForm.overtime)
            if (minutes === null) {
                this.dialogError = this.t('worktime', 'Bitte gültige Stunden eingeben.')
                return
            }
            this.dialogError = ''
            this.dialogSaving = true
            try {
                await YearlyCarryoverService.cancel(
                    this.cancellingEmployee.carryoverId,
                    minutes,
                    this.cancelForm.vacationDays,
                    this.cancelForm.reason,
                )
                showSuccessMessage(this.t('worktime', 'Übertrag korrigiert'))
                this.closeCancelModal()
            } catch (error) {
                this.dialogError = error.message
            } finally {
                this.dialogSaving = false
            }
            if (!this.dialogError) await this.loadCarryovers()
        },
        carryoverHours(value) {
            return value === null || value === undefined ? '–' : formatSignedDuration(hoursToMinutes(value))
        },
        excessLabel(emp) {
            return formatMinutes(hoursToMinutes(emp.overtimeHours) - hoursToMinutes(this.carryoverCapHours))
        },
        onInvalidHours() {
            showErrorMessage(this.t('worktime', 'Bitte Stunden wie 12:30 oder 12,5 eingeben. Der vorherige Wert bleibt stehen.'))
        },
        carryoverDays(value, signed = false) {
            return formatCarryoverDays(value, getLocale(), signed)
        },
        overtimeDeviation(emp) {
            return carryoverDeviation(emp.actualOvertimeHours, emp.overtimeHours)
        },
        vacationDeviation(emp) {
            return carryoverDeviation(emp.actualVacationRemaining, emp.vacationDays)
        },
        forfeitedDays(emp) {
            return forfeitedVacationDays(emp.actualVacationRemaining, emp.vacationDays)
        },
        // ---- Überstunden-Auszahlung (#401) ----
        async loadPayouts() {
            const isNewest = startRequest(this, 'payouts')
            try {
                const [teamYearData, payouts] = await Promise.all([
                    ReportService.getTeamYear(this.payoutYear),
                    OvertimePayoutService.getByYear(this.payoutYear),
                ])

                if (!isNewest()) return

                this.payoutEmployees = (teamYearData || []).map(r => ({
                    employeeId: r.employee.id,
                    fullName: r.employee.fullName,
                    saldoMinutes: r.totalOvertimeMinutes || 0,
                    paidOutMinutes: r.paidOutMinutes || 0,
                }))

                const nameMap = {}
                const startMap = {}
                this.employees.forEach(e => {
                    nameMap[e.id] = `${e.firstName} ${e.lastName}`
                    startMap[e.id] = e.timeBalanceStartDate
                })
                this.payoutHistory = (payouts || []).map(p => ({
                    ...p,
                    employeeName: nameMap[p.employeeId] || `#${p.employeeId}`,
                    beforeTimeBalance: !!startMap[p.employeeId] && p.payoutDate < startMap[p.employeeId],
                }))
            } catch (error) {
                console.error('Failed to load payouts:', error)
            }
        },
        openPayoutModal(emp) {
            this.payoutTarget = emp
            this.payoutForm = {
                hours: '',
                date: formatDateISO(new Date()),
                note: '',
            }
            this.dialogError = ''
            this.showPayoutModal = true
        },
        closePayoutModal() {
            this.showPayoutModal = false
            this.payoutTarget = null
        },
        async submitPayout() {
            if (this.dialogSaving) return
            const minutes = parseSignedHours(this.payoutForm.hours)
            const saldo = this.payoutTarget?.saldoMinutes || 0
            if (minutes === null || minutes <= 0) {
                this.dialogError = this.t('worktime', 'Bitte gültige Stunden eingeben.')
                return
            }
            if (minutes > saldo) {
                this.dialogError = this.t('worktime', 'Die Auszahlung darf den verfügbaren Saldo nicht überschreiten.')
                return
            }
            if (this.payoutForm.note.trim().length < 10) {
                this.dialogError = this.t('worktime', 'Bitte einen Grund mit mindestens 10 Zeichen angeben.')
                return
            }
            this.dialogError = ''
            this.dialogSaving = true
            try {
                await OvertimePayoutService.create(
                    this.payoutTarget.employeeId,
                    this.payoutForm.date,
                    minutes,
                    this.payoutForm.note.trim(),
                )
                showSuccessMessage(this.t('worktime', 'Auszahlung erfasst'))
                this.closePayoutModal()
            } catch (error) {
                this.dialogError = error.message
            } finally {
                this.dialogSaving = false
            }
            if (!this.dialogError) await this.loadPayouts()
        },
        async deletePayout(payout) {
            const forfeit = payout.kind === 'forfeit'
            const confirmed = await confirmAction(
                forfeit
                    ? this.t('worktime', 'Diese Ausbuchung löschen? Die Stunden zählen dann wieder zum Überstundensaldo. Ein bereits durchgeführter Übertrag bleibt unverändert.')
                    : this.t('worktime', 'Diese Auszahlung löschen? Der Überstundensaldo wird wieder erhöht.'),
                forfeit ? this.t('worktime', 'Ausbuchung löschen') : this.t('worktime', 'Auszahlung löschen'),
                this.t('worktime', 'Löschen'),
                true,
            )
            if (!confirmed) return
            try {
                await OvertimePayoutService.delete(payout.id)
                showSuccessMessage(forfeit ? this.t('worktime', 'Ausbuchung gelöscht') : this.t('worktime', 'Auszahlung gelöscht'))
                await this.loadPayouts()
            } catch (error) {
                showErrorMessage(error.message)
            }
        },
        formatDateDisplay(iso) {
            if (!iso) return ''
            return iso.split('-').reverse().join('.')
        },
    },
}
</script>

<style scoped>
.settings-view {
    padding: 20px;
    padding-left: 50px;
    max-width: 1100px;
}

.view-header {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
}

.settings-view h2 {
    margin: 0;
}

.settings-layout {
    display: grid;
    grid-template-columns: 240px 1fr;
    gap: 24px;
    align-items: start;
}

/* Breite Tabellen duerfen die Rasterspalte nicht ueber die Karte hinaus aufweiten. */
.settings-content {
    min-width: 0;
}

/* Stärkere Eingabe-Borders – NC-Default ist zu blass */
.settings-content :deep(input[type="text"]),
.settings-content :deep(input[type="number"]),
.settings-content :deep(input[type="date"]),
.settings-content :deep(input[type="time"]),
.settings-content :deep(textarea) {
    border: 1px solid var(--color-border-dark, var(--color-border));
}

.settings-content :deep(input[type="text"]:focus),
.settings-content :deep(input[type="number"]:focus),
.settings-content :deep(input[type="date"]:focus),
.settings-content :deep(input[type="time"]:focus),
.settings-content :deep(textarea:focus) {
    border-color: var(--color-primary-element);
}

@media (max-width: 900px) {
    .settings-layout {
        grid-template-columns: 1fr;
    }
}

.section-header-actions {
    margin-bottom: 16px;
}

:where(.settings-content) .form-group {
    margin-bottom: 16px;
}

:where(.settings-content) .form-group label {
    display: block;
    margin-bottom: 6px;
    font-weight: 500;
}

:where(.settings-content) .form-row {
    display: flex;
    gap: 16px;
    align-items: flex-end;
    flex-wrap: wrap;
}

:where(.settings-content) .input-field {
    width: 100%;
    padding: 8px;
    border: 1px solid var(--color-border);
    border-radius: var(--border-radius);
}

.input-small {
    width: 8rem;
}

.input-medium {
    width: 13rem;
    max-width: 100%;
}

.principal-option {
    display: flex;
    align-items: center;
    gap: 8px;
}

.principal-label {
    font-weight: 500;
}

.principal-sublabel {
    color: var(--color-text-maxcontrast);
    font-size: 13px;
}

.help-text {
    margin-top: 4px;
    font-size: 13px;
    color: var(--color-text-maxcontrast);
}

/* #569: Sondertage — Auswahl je Tag */
.special-day-label {
    display: block;
    font-weight: 600;
    margin-bottom: 4px;
}

.special-day-options {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 20px;
}

.pdf-structure {
    overflow-wrap: anywhere;
}

.folder-picker {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    margin-bottom: 8px;
}

.selected-path {
    font-family: monospace;
    color: var(--color-text-maxcontrast);
    padding: 4px 8px;
    background: var(--color-background-hover);
    border-radius: var(--border-radius);
}

/* PDF-Archiv-Status (#323) */
.archive-status {
    margin-top: 16px;
    border-top: 1px solid var(--color-border);
    padding-top: 16px;
}

.archive-failed-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 8px 0 12px;
}

.archive-failed-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 12px;
    border: 1px solid var(--color-error, var(--color-border-dark));
    border-radius: var(--border-radius-large, 12px);
    background: var(--color-main-background);
}

.archive-failed-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
}

.archive-failed-month {
    color: var(--color-text-maxcontrast);
    font-size: 13px;
}

.archive-failed-error {
    color: var(--color-error-text, var(--color-error));
    font-size: 12px;
    overflow-wrap: anywhere;
}

.archive-done-list {
    margin: 8px 0 12px;
}

.archive-done-caption {
    margin-bottom: 4px;
}

.archive-done-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 3px 0;
    font-size: 13px;
}

.archive-done-check {
    color: var(--color-success-text);
    font-weight: 700;
}

.archive-done-name {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.archive-done-date {
    margin-left: auto;
    color: var(--color-text-maxcontrast);
    white-space: nowrap;
}

/* Holiday management styles */
.holiday-filters {
    margin-bottom: 16px;
}

/* Tabellen im Card-Look wie Audit/Genehmigungen */
.settings-table-card {
    background: var(--color-main-background);
    border: 1px solid var(--color-border-dark, var(--color-border));
    border-radius: var(--border-radius-large, 12px);
    padding: 2px 16px;
    margin-top: 16px;
    overflow-x: auto;
}

.settings-table-card .holiday-table,
.settings-table-card .carryover-table {
    margin-top: 0;
}

.holiday-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 16px;
}

.holiday-table th,
.holiday-table td {
    padding: 8px 5px;
    overflow-wrap: anywhere;
    text-align: left;
    border-bottom: 1px solid var(--color-border);
}

.holiday-table th {
    font-weight: 600;
    color: var(--color-text-maxcontrast);
    border-bottom: 2px solid var(--color-border-dark, var(--color-border));
}

.holiday-table th:not(:nth-child(3)) {
    width: 1%;
}

.holiday-table th,
.holiday-table td:not(:nth-child(3)) {
    white-space: nowrap;
}

.holiday-table .holiday-details-row td {
    white-space: normal;
}

.holiday-table td.actions > * {
    display: inline-flex;
    margin-inline: 1px;
    vertical-align: middle;
}

.state-selection {
    display: flex;
    gap: 8px;
    margin-bottom: 8px;
}

.state-checkboxes {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 4px;
    max-height: 200px;
    overflow-y: auto;
    padding: 8px;
    border: 1px solid var(--color-border);
    border-radius: var(--border-radius);
}

.readonly-value {
    display: block;
    padding: 8px;
    background: var(--color-background-hover);
    border-radius: var(--border-radius);
}

/* Grouped holiday view styles */
.col-expand {
    width: 32px;
    cursor: pointer;
}

@container wt-fit (max-width: 539px) {
    .holiday-table td.col-expand {
        float: inline-end;
    }
}

.holiday-row {
    cursor: pointer;
}

.holiday-row:hover {
    background: var(--color-background-hover);
}

.holiday-details-row {
    background: var(--color-background-dark);
}

.holiday-details-row td {
    padding: 12px;
}

.state-count {
    color: var(--color-text-maxcontrast);
    font-size: 13px;
}

.state-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}

.state-chips.readonly {
    padding: 8px;
    background: var(--color-background-hover);
    border-radius: var(--border-radius);
}

.state-chip {
    display: inline-block;
    padding: 4px 10px;
    background: var(--color-primary-element-light);
    color: var(--color-primary-element);
    border-radius: 12px;
    font-size: 13px;
}

.carryover-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 12px;
}

.carryover-table th,
.carryover-table td {
    padding: 6px 8px;
    border-bottom: 1px solid var(--color-border);
    text-align: left;
    vertical-align: middle;
}

.carryover-table th {
    font-weight: 600;
    font-size: 14px;
    color: var(--color-text-maxcontrast);
    border-bottom: 2px solid var(--color-border-dark, var(--color-border));
}

.carryover-input {
    width: 92px !important;
    padding-inline: 6px;
    text-align: right;
    -moz-appearance: textfield;
    appearance: textfield;
}

/* Spinner buttons take the room a value like -453,07 or 12,5 needs. */
.carryover-input::-webkit-inner-spin-button,
.carryover-input::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
}

.settings-table-card--compact {
    padding: 2px 4px;
}

.carryover-table--compact th,
.carryover-table--compact td {
    padding: 6px 3px;
}

.carryover-table--compact th {
    white-space: normal;
    font-size: inherit;
}

.carryover-table--compact .carryover-group-row th {
    border-bottom: 0;
    padding-bottom: 0;
}

.carryover-table--compact th.carryover-group {
    text-align: center;
    border-bottom: 1px solid var(--color-border-dark, var(--color-border));
}

.carryover-table--compact .carryover-detail-row > td,
.carryover-table--compact .carryover-hint-row > td {
    padding-top: 0;
    white-space: normal;
}

.carryover-table--compact tr:has(+ .carryover-detail-row) > td,
.carryover-table--compact tr:has(+ .carryover-hint-row) > td,
.carryover-table--compact .carryover-detail-row:has(+ .carryover-hint-row) > td {
    border-bottom: 0;
}

.carryover-name {
    display: block;
    white-space: normal;
}

.carryover-toggle {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    margin: 0;
    padding: 0 0 0 2px;
    min-height: var(--default-clickable-area, 34px);
    border: 0;
    border-radius: var(--border-radius-element, 8px);
    background: none;
    color: var(--color-main-text);
    font: inherit;
    white-space: normal;
    text-align: start;
    cursor: pointer;
}

.carryover-name,
.carryover-toggle span:not(.material-design-icon),
.carryover-locked-note {
    min-width: 0;
    overflow-wrap: anywhere;
    hyphens: auto;
}

.carryover-toggle:hover {
    background: var(--color-background-hover);
}

.carryover-toggle .material-design-icon {
    color: var(--color-primary-element);
}

.carryover-table--compact .carryover-select {
    width: 1%;
    padding-inline: 0;
}

.carryover-row--selected > td {
    background: var(--color-primary-element-light);
}

.carryover-bulk {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-inline-start: auto;
}

.carryover-bulk-count {
    color: var(--color-text-maxcontrast);
}

.carryover-transfer-list {
    margin: 0 0 12px;
    padding-inline-start: 20px;
    list-style: disc;
}

.carryover-breakdown {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 12px 40px;
    padding: 12px 16px;
    border: 1px solid var(--color-border-dark, var(--color-border));
    border-radius: var(--border-radius-large, 12px);
}

.carryover-breakdown table {
    border-collapse: collapse;
}

.carryover-breakdown caption {
    text-align: left;
    font-weight: 600;
    padding-bottom: 2px;
}

.carryover-breakdown td {
    border: 0;
    padding: 1px 24px 1px 0;
}

.carryover-breakdown td.text-right {
    padding-right: 0;
    white-space: nowrap;
}

.carryover-breakdown .carryover-breakdown-sum td {
    border-top: 1px solid var(--color-border-dark, var(--color-border));
    font-weight: 600;
    padding-top: 3px;
}

.carryover-input--changed {
    border-color: var(--color-warning) !important;
}

.carryover-deviation {
    display: block;
    white-space: normal;
    font-size: 13px;
    color: var(--color-warning-text);
}

.carryover-forfeit,
.carryover-open-requests {
    margin: 0;
}

/* The table scrolls sideways on phones; the hint has to stay readable without scrolling. */
@media (max-width: 600px) {
    .carryover-open-requests {
        position: sticky;
        left: 0;
        max-width: calc(100vw - 120px);
    }
}

.carryover-cap .help-text {
    margin-top: 4px;
}

.carryover-capped-label {
    display: block;
    font-size: 13px;
    color: var(--color-text-maxcontrast);
}

.carryover-excess {
    margin: 0;
}

.carryover-excess p {
    margin: 0;
}

.carryover-excess-choices {
    display: flex;
    flex-direction: column;
    margin: 4px 0;
}

.carryover-excess-hint {
    color: var(--color-text-maxcontrast);
    font-size: 13px;
}

.payout-kind {
    font-weight: 600;
    color: var(--color-main-text);
    margin-inline-end: 4px;
}

.carryover-input--days {
    width: 64px !important;
}

.carryover-note-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 6px;
}

.carryover-note {
    width: 100% !important;
    min-width: 100px;
    text-overflow: ellipsis;
}

/* Nextcloud sets nowrap on tables; without this a long note pushes the correction button out of the card. */
.carryover-locked-note {
    flex: 1 1 auto;
    white-space: normal;
}


.carryover-actual {
    color: var(--color-text-maxcontrast);
}

.carryover-opening {
    display: block;
    font-size: 13px;
    white-space: normal;
}

.carryover-opening,
.carryover-locked-value,
.carryover-locked-note {
    color: var(--color-text-maxcontrast);
}

.carryover-locked-label {
    display: flex;
    align-items: center;
    gap: 4px;
    white-space: nowrap;
    color: var(--color-text-maxcontrast);
}

.carryover-actions {
    /* #440: darf umbrechen statt die Spalte auf die volle Button-Breite zu
       zwingen — spart horizontalen Platz auf schmalen Panels. */
    white-space: normal;
}

.carryover-year-status {
    align-self: center;
}

.year-status {
    font-size: 13px;
}

.year-status--closed {
    color: var(--color-success-text);
}

.year-status--open {
    color: var(--color-warning-text);
}

.value-positive {
    color: var(--color-success-text);
}

.value-negative {
    color: var(--color-error-text);
}

.payout-hours {
    white-space: nowrap;
}

.value-na {
    color: var(--color-text-maxcontrast);
}

.payout-hist-title {
    margin: 24px 0 8px;
    font-size: var(--default-font-size);
    font-weight: 600;
}

.payout-hist-empty {
    color: var(--color-text-maxcontrast);
    font-size: 13px;
}

.payout-note {
    color: var(--color-text-maxcontrast);
}

.carryover-table .text-right.text-right {
    text-align: right;
}
</style>
