import { useState } from 'react';
import type { FormEvent } from 'react';
import { TimelineService } from './services/timelineService';
import './App.css';

function App() {
  const [userInput, setUserInput] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [loading, setLoading] = useState(false);
  const [timelineHtml, setTimelineHtml] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!userInput.trim() || !dateFrom || !dateTo) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError('');
    setTimelineHtml('');

    try {
      // Initiate timeline generation
      const runId = await TimelineService.generateTimeline(
        userInput,
        dateFrom,
        dateTo
      );

      // Poll for completion
      const htmlResponse = await TimelineService.pollUntilComplete(
        runId,
        () => console.log('Still processing...')
      );

      setTimelineHtml(htmlResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header>
        <h1>Timeline Generator</h1>
        <p>Generate interactive timelines using AI</p>
      </header>

      <main>
        <form onSubmit={handleSubmit} className="timeline-form">
          <div className="form-group">
            <label htmlFor="userInput">
              What timeline would you like to generate?
            </label>
            <textarea
              id="userInput"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="E.g., Major events in World War II"
              rows={4}
              disabled={loading}
            />
          </div>

          <div className="date-range">
            <div className="form-group">
              <label htmlFor="dateFrom">From Date</label>
              <input
                type="date"
                id="dateFrom"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="dateTo">To Date</label>
              <input
                type="date"
                id="dateTo"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="generate-btn">
            {loading ? 'Generating Timeline...' : 'Generate Timeline'}
          </button>
        </form>

        {error && (
          <div className="error-message">
            <strong>Error:</strong> {error}
          </div>
        )}

        {timelineHtml && (
          <div className="timeline-container">
            <h2>Generated Timeline</h2>
            <div 
              className="timeline-content"
              dangerouslySetInnerHTML={{ __html: timelineHtml }}
            />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
