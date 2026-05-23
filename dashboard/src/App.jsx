import React, { useState } from 'react';
import axios from 'axios';
import { collection, addDoc } from 'firebase/firestore';
import { db } from './firebase';

function App() {
  const [status, setStatus] = useState('idle'); // 'idle' | 'analyzing' | 'success' | 'error'
  const [report, setReport] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedFile, setSelectedFile] = useState('production_error.log');

  const runDiagnosticPipeline = async () => {
    setStatus('analyzing');
    setErrorMessage('');
    
    try {
      // Pass the target file name to the backend system architecture
      const response = await axios.post('http://127.0.0.1:5001/api/analyze', {
        log_file: selectedFile
      });
      const data = response.data;
      setReport(data);

      // 2. Commit diagnostic record to distributed cloud ledger (Firestore)
      await addDoc(collection(db, "reports"), {
        summary: data.summary,
        root_cause: data.root_cause,
        recommended_fix: data.recommended_fix,
        timestamp: new Date()
      });

      setStatus('success');
    } catch (err) {
      console.error("Pipeline Failure Details:", err);
      setStatus('error');
      
      // Extract clean error telemetry to present to the developer
      if (err.response && err.response.data && err.response.data.error) {
        setErrorMessage(err.response.data.error);
      } else if (err.message.includes('Network Error')) {
        setErrorMessage("Flask server offline. Verify 127.0.0.1:5001 is listening.");
      } else {
        setErrorMessage("Transaction aborted. Check Firebase write permissions.");
      }
    }
  };

  return (
    <div style={styles.dashboardContainer}>
      {/* Header System */}
      <header style={styles.header}>
        <div style={styles.brandGroup}>
          <div style={{
            ...styles.statusBeacon,
            backgroundColor: status === 'analyzing' ? '#FFC107' : status === 'error' ? '#FF5252' : '#00E676'
          }} />
          <h1 style={styles.title}>Aether <span style={styles.titleThin}>Log Core</span></h1>
        </div>
        <span style={styles.systemBadge}>v1.0.0 // PRODUCTION_STABLE</span>
      </header>

      <hr style={styles.divider} />

      {/* Main Command Workspace */}
      <main style={styles.workspace}>
        <section style={styles.controlPanel}>
          <p style={styles.subtitle}>
            Intercept structural anomalies inside your production clusters. Dispatches raw text files to contextual neural models for immediate architectural extraction.
          </p>

          {/* Test Case Target Dropdown Module */}
          <div style={{ marginBottom: '24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '11px', color: '#4D5370', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Target Environment Log
            </label>
            <select 
              value={selectedFile} 
              onChange={(e) => setSelectedFile(e.target.value)}
              style={styles.dropdownSelector}
            >
              <option value="production_error.log">Default Cluster (production_error.log)</option>
              <option value="test_cases/database_timeout.log">Scenario A: Database Exhaustion (database_timeout.log)</option>
              <option value="test_cases/auth_failure.log">Scenario B: Cryptographic Mismatch (auth_failure.log)</option>
              <option value="test_cases/null_pointer.log">Scenario C: Memory Null Pointer (null_pointer.log)</option>
              <option value="test_cases/extreme_cascading_failure.log">Scenario Doom: Holy Moly (extreme_cascading_failure.log)</option>
            </select>
          </div>
          
          <button 
            onClick={runDiagnosticPipeline} 
            disabled={status === 'analyzing'}
            style={{
              ...styles.actionButton,
              backgroundColor: status === 'analyzing' ? '#2A2A3A' : '#007BFF',
              cursor: status === 'analyzing' ? 'not-allowed' : 'pointer'
            }}
          >
            {status === 'analyzing' ? 'COMPILING TELEMETRY...' : 'RUN COGNITIVE DIAGNOSTIC'}
          </button>
        </section>

        {/* Dynamic State Feedback */}
        {status === 'error' && (
          <div style={styles.errorBox}>
            <span style={styles.terminalPrompt}>[CRITICAL_FAILURE]</span> {errorMessage}
          </div>
        )}

        {status === 'analyzing' && (
          <div style={styles.loadingContainer}>
            <div style={styles.loadingBarProgress} />
            <p style={styles.loadingText}>Reading system buffers... Mapping schema constraints... Isolating root exceptions...</p>
          </div>
        )}

        {/* Analytical Output Card */}
        {status === 'success' && report && (
          <article style={styles.reportCard}>
            <div style={styles.cardHeader}>
              <h2 style={styles.cardTitle}>Extracted Architecture Telemetry</h2>
              <span style={styles.successBadge}>ANALYSIS_COMPLETE</span>
            </div>

            <div style={styles.dataGroup}>
              <h3 style={styles.dataLabel}>Executive Summary</h3>
              <p style={styles.dataText}>{report.summary}</p>
            </div>

            <div style={styles.dataGroup}>
              <h3 style={styles.dataLabel}>Root Cause Analysis</h3>
              <p style={styles.dataText}>{report.root_cause}</p>
            </div>

            <div style={styles.dataGroup}>
              <h3 style={styles.dataLabel}>Resolution Blueprint</h3>
              <pre style={styles.codeBlock}><code>{report.recommended_fix}</code></pre>
            </div>
          </article>
        )}
      </main>
    </div>
  );
}

// Production Dark-Mode Stylesheet Architecture
const styles = {
  dashboardContainer: {
    backgroundColor: '#0D0E15',
    color: '#E2E4F0',
    minHeight: '100vh',
    padding: '40px 20px',
    fontFamily: '"SF Mono", Monaco, Consolas, "Liberation Mono", monospace',
  },
  header: {
    maxWidth: '1000px',
    margin: '0 auto',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: '10px'
  },
  brandGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px'
  },
  statusBeacon: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    boxShadow: '0 0 10px rgba(0, 230, 118, 0.4)',
    transition: 'background-color 0.3s ease'
  },
  title: {
    fontSize: '24px',
    fontWeight: '700',
    letterSpacing: '-0.5px',
    color: '#FFFFFF',
    margin: 0
  },
  titleThin: {
    fontWeight: '300',
    color: '#8A92B2'
  },
  systemBadge: {
    fontSize: '11px',
    color: '#4D5370',
    border: '1px solid #222533',
    padding: '4px 8px',
    borderRadius: '4px'
  },
  divider: {
    border: 'none',
    height: '1px',
    backgroundColor: '#1E2235',
    maxWidth: '1000px',
    margin: '20px auto 40px auto'
  },
  workspace: {
    maxWidth: '1000px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '30px'
  },
  controlPanel: {
    backgroundColor: '#131520',
    border: '1px solid #1E2235',
    borderRadius: '8px',
    padding: '30px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
  },
  dropdownSelector: {
    backgroundColor: '#07080C',
    border: '1px solid #1E2235',
    color: '#E2E4F0',
    padding: '12px 16px',
    borderRadius: '4px',
    fontFamily: 'inherit',
    fontSize: '13px',
    width: '100%',
    cursor: 'pointer',
    outline: 'none'
  },
  subtitle: {
    fontSize: '14px',
    lineHeight: '1.6',
    color: '#8A92B2',
    margin: '0 0 24px 0',
    maxWidth: '700px'
  },
  actionButton: {
    color: '#FFFFFF',
    border: 'none',
    padding: '14px 28px',
    fontSize: '13px',
    fontWeight: '600',
    borderRadius: '4px',
    letterSpacing: '0.5px',
    transition: 'all 0.2s ease',
    boxShadow: '0 4px 14px rgba(0, 123, 255, 0.3)'
  },
  errorBox: {
    backgroundColor: 'rgba(255, 82, 82, 0.06)',
    border: '1px solid #FF5252',
    borderRadius: '6px',
    padding: '16px',
    color: '#FF8A8A',
    fontSize: '13px',
    lineHeight: '1.5'
  },
  terminalPrompt: {
    fontWeight: '700',
    marginRight: '6px'
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    padding: '20px 0'
  },
  loadingBarProgress: {
    height: '3px',
    backgroundColor: '#007BFF',
    borderRadius: '2px',
    animation: 'pulse 1.5s infinite ease-in-out',
    width: '100%'
  },
  loadingText: {
    fontSize: '12px',
    color: '#4D5370',
    margin: 0
  },
  reportCard: {
    backgroundColor: '#131520',
    border: '1px solid #1E2235',
    borderRadius: '8px',
    padding: '40px',
    display: 'flex',
    flexDirection: 'column',
    gap: '28px',
    textAlign: 'left',
    alignItems: 'flex-start'
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid #1E2235',
    paddingBottom: '16px'
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#FFFFFF',
    margin: 0
  },
  successBadge: {
    fontSize: '10px',
    backgroundColor: 'rgba(0, 230, 118, 0.08)',
    color: '#00E676',
    border: '1px solid #00E676',
    padding: '3px 8px',
    borderRadius: '4px',
    fontWeight: '700'
  },
  dataGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    width: '100%' // Forces the container to stretch to the card's edge
  },
  dataLabel: {
    fontSize: '12px',
    color: '#4D5370',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    margin: 0,
    fontWeight: '700'
  },
  dataText: {
    fontSize: '14px',
    lineHeight: '1.6',
    color: '#C5C9DB',
    margin: 0
  },
 codeBlock: {
    backgroundColor: '#07080C',
    border: '1px solid #141622',
    padding: '20px',
    borderRadius: '6px',
    margin: 0,
    color: '#50FA7B',
    fontSize: '13px',
    lineHeight: '1.5',
    whiteSpace: 'pre-wrap', 
    wordBreak: 'break-word',  
    width: '100%',            
    boxSizing: 'border-box'   
  }
};

export default App;