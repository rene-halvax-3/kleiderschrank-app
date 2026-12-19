// Supabase-Zugang: dasselbe Projekt wie Essensplaner und CrossFit-App (gleiche Anmeldung).
// Der Publishable Key darf öffentlich sein, geschützt wird über die Zugriffsregeln in der Datenbank.
export const SUPABASE_URL = 'https://ezksglakpbmhyzqhpztd.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_RHOfJQ0MsJy48VPj2WxLew_GgfXkvFD';

// Nur René nutzt die App (später erweiterbar)
export const OWNER = 'rene';
export const BUCKET = 'kleiderschrank';

// Wetter für Unterpremstätten
export const ORT = { name: 'Unterpremstätten', lat: 46.97, lon: 15.40 };

// Renés Stil-Profil (von Claude am 19.12.2026 aus Fotos bestimmt): wird beim ersten Anmelden
// automatisch gespeichert, danach im Reiter „Stil“ → Profil änderbar.
export const DEFAULT_STIL = {
  unterton: 'warm', haar: 'dunkelbraun', augen: 'dunkelbraun', statur: 'athletisch',
  stil: ['smart', 'sportlich'], job: ['buero', 'kunden', 'baustelle'], farbtyp: 'herbst'
};
