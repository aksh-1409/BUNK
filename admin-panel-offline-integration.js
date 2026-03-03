/**
 * Admin Panel - Offline Events Integration
 * Add this code to admin-panel/renderer.js
 */

// ==================== OFFLINE EVENTS FUNCTIONS ====================
// Add these functions after the attendance history functions

// Show offline events modal
async function showOfflineEvents(sessionId) {
  try {
    console.log('📴 Loading offline events for session:', sessionId);
    
    const response = await fetch(`${SERVER_URL}/api/attendance/offline-events/${sessionId}`);
    const data = await response.json();
    
    if (data.success) {
      if (data.offlineEvents && data.offlineEvents.length > 0) {
        renderOfflineEventsModal(data.offlineEvents, data.studentName, data.date);
      } else {
        showNotification('No offline events found for this session', 'info');
      }
    } else {
      showNotification('Failed to load offline events', 'error');
    }
  } catch (error) {
    console.error('❌ Error loading offline events:', error);
    showNotification('Failed to load offline events', 'error');
  }
}

// Render offline events modal
function renderOfflineEventsModal(events, studentName, date) {
  // Remove existing modal if any
  const existingModal = document.getElementById('offlineEventsModal');
  if (existingModal) {
    existingModal.remove();
  }
  
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.id = 'offlineEventsModal';
  modal.style.display = 'flex';
  
  const content = `
    <div class="modal-content" style="max-width: 900px; max-height: 90vh; overflow-y: auto;">
      <div class="modal-header">
        <div>
          <h2>📴 Offline Events</h2>
          <p style="color: var(--text-secondary); font-size: 14px; margin-top: 5px;">
            ${studentName} - ${new Date(date).toLocaleDateString()}
          </p>
        </div>
        <button class="close-btn" onclick="closeOfflineEventsModal()">×</button>
      </div>
      <div class="modal-body">
        ${events.map((event, index) => `
          <div class="offline-event-card" style="
            background: var(--bg-secondary);
            border: 1px solid var(--border);
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 20px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          ">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
              <h3 style="color: var(--text-primary); margin: 0;">
                Event #${index + 1}
              </h3>
              <span style="
                background: ${event.acceptedDuration === event.offlineDuration ? 'var(--success)' : 'var(--warning)'};
                color: #fff;
                padding: 4px 12px;
                border-radius: 12px;
                font-size: 12px;
                font-weight: bold;
              ">
                ${event.acceptedDuration === event.offlineDuration ? '✅ Fully Accepted' : '⚠️ Partially Accepted'}
              </span>
            </div>
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 16px;">
              <div style="background: var(--bg-primary); padding: 12px; border-radius: 8px;">
                <div style="color: var(--text-secondary); font-size: 12px; margin-bottom: 4px;">Disconnected At</div>
                <div style="color: var(--text-primary); font-weight: 600;">
                  ${new Date(event.disconnectedAt).toLocaleString()}
                </div>
              </div>
              
              <div style="background: var(--bg-primary); padding: 12px; border-radius: 8px;">
                <div style="color: var(--text-secondary); font-size: 12px; margin-bottom: 4px;">Reconnected At</div>
                <div style="color: var(--text-primary); font-weight: 600;">
                  ${new Date(event.reconnectedAt).toLocaleString()}
                </div>
              </div>
              
              <div style="background: var(--bg-primary); padding: 12px; border-radius: 8px;">
                <div style="color: var(--text-secondary); font-size: 12px; margin-bottom: 4px;">Offline Duration</div>
                <div style="color: var(--text-primary); font-weight: 600; font-size: 18px;">
                  ${Math.floor(event.offlineDuration / 60)}m ${event.offlineDuration % 60}s
                </div>
              </div>
              
              <div style="background: var(--bg-primary); padding: 12px; border-radius: 8px;">
                <div style="color: var(--text-secondary); font-size: 12px; margin-bottom: 4px;">Accepted Duration</div>
                <div style="color: ${event.acceptedDuration === event.offlineDuration ? 'var(--success)' : 'var(--warning)'}; font-weight: 600; font-size: 18px;">
                  ${Math.floor(event.acceptedDuration / 60)}m ${event.acceptedDuration % 60}s
                </div>
              </div>
            </div>
            
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 16px;">
              <div style="text-align: center; padding: 8px; background: var(--bg-primary); border-radius: 6px;">
                <div style="font-size: 24px; margin-bottom: 4px;">📶</div>
                <div style="color: var(--text-secondary); font-size: 11px;">WiFi Checks</div>
                <div style="color: var(--text-primary); font-weight: 600;">${event.wifiChecks || 0}</div>
              </div>
              
              <div style="text-align: center; padding: 8px; background: var(--bg-primary); border-radius: 6px;">
                <div style="font-size: 24px; margin-bottom: 4px;">🔔</div>
                <div style="color: var(--text-secondary); font-size: 11px;">Random Rings</div>
                <div style="color: var(--text-primary); font-weight: 600;">${event.randomRingsCount || 0}</div>
              </div>
              
              <div style="text-align: center; padding: 8px; background: var(--bg-primary); border-radius: 6px;">
                <div style="font-size: 24px; margin-bottom: 4px;">${event.randomRingsVerified ? '✅' : '❌'}</div>
                <div style="color: var(--text-secondary); font-size: 11px;">Verified</div>
                <div style="color: var(--text-primary); font-weight: 600;">${event.randomRingsVerified ? 'Yes' : 'No'}</div>
              </div>
              
              <div style="text-align: center; padding: 8px; background: var(--bg-primary); border-radius: 6px;">
                <div style="font-size: 24px; margin-bottom: 4px;">📡</div>
                <div style="color: var(--text-secondary); font-size: 11px;">WiFi BSSID</div>
                <div style="color: var(--text-primary); font-weight: 600; font-size: 10px;">${event.wifiBSSID ? event.wifiBSSID.substring(0, 17) : 'N/A'}</div>
              </div>
            </div>
            
            ${event.rejectionReason ? `
              <div style="
                background: #fff3cd;
                border: 1px solid #ffc107;
                border-radius: 8px;
                padding: 12px;
                margin-bottom: 12px;
              ">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span style="font-size: 20px;">⚠️</span>
                  <div>
                    <div style="font-weight: 600; color: #856404; margin-bottom: 4px;">Rejection Reason</div>
                    <div style="color: #856404; font-size: 14px;">${event.rejectionReason.replace(/_/g, ' ').toUpperCase()}</div>
                  </div>
                </div>
              </div>
            ` : ''}
            
            ${event.lectureTransition?.split ? `
              <div style="
                background: #d1ecf1;
                border: 1px solid #17a2b8;
                border-radius: 8px;
                padding: 12px;
              ">
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                  <span style="font-size: 20px;">🔄</span>
                  <div style="font-weight: 600; color: #0c5460;">Lecture Transition Detected</div>
                </div>
                <div style="color: #0c5460; font-size: 14px;">
                  Time was split between two different lectures:
                  <ul style="margin: 8px 0 0 20px;">
                    <li>First Lecture: ${Math.floor(event.lectureTransition.lecture1Duration / 60)} minutes</li>
                    <li>Second Lecture: ${Math.floor(event.lectureTransition.lecture2Duration / 60)} minutes</li>
                  </ul>
                </div>
              </div>
            ` : ''}
          </div>
        `).join('')}
        
        <div style="
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 16px;
          margin-top: 20px;
        ">
          <h4 style="color: var(--text-primary); margin-bottom: 12px;">📊 Summary</h4>
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px;">
            <div>
              <div style="color: var(--text-secondary); font-size: 12px;">Total Events</div>
              <div style="color: var(--text-primary); font-weight: 600; font-size: 20px;">${events.length}</div>
            </div>
            <div>
              <div style="color: var(--text-secondary); font-size: 12px;">Total Offline Time</div>
              <div style="color: var(--text-primary); font-weight: 600; font-size: 20px;">
                ${Math.floor(events.reduce((sum, e) => sum + e.offlineDuration, 0) / 60)} min
              </div>
            </div>
            <div>
              <div style="color: var(--text-secondary); font-size: 12px;">Total Accepted Time</div>
              <div style="color: var(--success); font-weight: 600; font-size: 20px;">
                ${Math.floor(events.reduce((sum, e) => sum + e.acceptedDuration, 0) / 60)} min
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeOfflineEventsModal()">Close</button>
      </div>
    </div>
  `;
  
  modal.innerHTML = content;
  document.body.appendChild(modal);
}

// Close offline events modal
function closeOfflineEventsModal() {
  const modal = document.getElementById('offlineEventsModal');
  if (modal) {
    modal.remove();
  }
}

// ==================== UPDATE ATTENDANCE TABLE ====================
// Modify the renderAttendanceHistoryTable function to add offline events column

// Find this line in renderAttendanceHistoryTable:
// <th>Actions</th>

// Add before it:
// <th>Offline Events</th>

// Then in the table row, find:
// <td>...</td> <!-- Actions column -->

// Add before it:
/*
<td style="text-align: center;">
  ${student.offlineEvents && student.offlineEvents.length > 0 ? `
    <button 
      class="btn-icon" 
      onclick="showOfflineEvents('${student._id}')" 
      title="View ${student.offlineEvents.length} offline event(s)"
      style="
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: #fff;
        padding: 6px 12px;
        border-radius: 6px;
        border: none;
        cursor: pointer;
        font-size: 12px;
        font-weight: 600;
        display: inline-flex;
        align-items: center;
        gap: 4px;
      "
    >
      📴 ${student.offlineEvents.length}
    </button>
  ` : `
    <span style="color: var(--text-secondary); font-size: 12px;">-</span>
  `}
</td>
*/

// ==================== USAGE INSTRUCTIONS ====================
/*
1. Open admin-panel/renderer.js
2. Add the showOfflineEvents and renderOfflineEventsModal functions
3. Add closeOfflineEventsModal function
4. Update renderAttendanceHistoryTable to include offline events column
5. Save and restart admin panel
*/
