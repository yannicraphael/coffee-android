// Fängt Abstürze der Oberfläche ab. Statt eines leeren Bildschirms gibt es einen Notausgang:
// die gespeicherten Daten als Datei sichern und die App neu starten.
import { Component } from 'react';
import { storage } from '../storage/storage.js';
import { backupFileName } from '../data/exportImport.js';
import { saveFile } from '../platform/files.js';
import { makeT, defaultLang } from '../i18n/i18n.jsx';

export default class ErrorBoundary extends Component {
  state = { error: null, saved: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  exportData = async () => {
    try {
      const { data } = await storage.load();
      const json = JSON.stringify({ app: 'barista', exportedAt: new Date().toISOString(), data }, null, 2);
      this.setState({ saved: await saveFile(backupFileName('json'), json, 'application/json') });
    } catch {
      this.setState({ saved: false });
    }
  };

  render() {
    if (!this.state.error) return this.props.children;
    const t = makeT(defaultLang());
    return (
      <div className="crash" role="alert">
        <h1>{t('crash.title')}</h1>
        <p>{t('crash.text')}</p>
        <button type="button" className="btn primary big" onClick={this.exportData}>{t('crash.export')}</button>
        {this.state.saved === false && <p className="muted">{t('crash.exportFailed')}</p>}
        <button type="button" className="btn" onClick={() => window.location.reload()}>{t('crash.reload')}</button>
      </div>
    );
  }
}
