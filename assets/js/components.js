// BankLens Interactive Components controller (Modals, Dropdowns, SQL Executor)

const BankLensComponents = {
  init() {
    this.setupDropdowns();
    this.setupModals();
    this.setupSQLExplorer();
  },

  // Dropdown menus toggle logic (Notification, User Profile)
  setupDropdowns() {
    const triggers = document.querySelectorAll('.dropdown-trigger');
    
    triggers.forEach(trigger => {
      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const dropdown = trigger.closest('.dropdown');
        if (!dropdown) return;
        
        const menu = dropdown.querySelector('.dropdown-menu');
        
        // Close all other dropdowns
        document.querySelectorAll('.dropdown-menu').forEach(m => {
          if (m !== menu) m.classList.remove('show');
        });

        if (menu) {
          menu.classList.toggle('show');
        }
      });
    });

    // Close dropdowns on clicking outside
    document.addEventListener('click', () => {
      document.querySelectorAll('.dropdown-menu').forEach(menu => {
        menu.classList.remove('show');
      });
    });
  },

  // Modal Dialogs overlay trigger controllers
  setupModals() {
    const overlays = document.querySelectorAll('.modal-overlay');
    const closeBtns = document.querySelectorAll('.modal-close-btn');

    closeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const overlay = btn.closest('.modal-overlay');
        if (overlay) {
          overlay.classList.remove('show');
        }
      });
    });

    overlays.forEach(overlay => {
      // Close modal on click on background overlay
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          overlay.classList.remove('show');
        }
      });
    });
  },

  // Helper to open a modal programmatically
  openModal(modalId, options = {}) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    if (options.title) {
      const titleEl = modal.querySelector('.modal-title');
      if (titleEl) titleEl.textContent = options.title;
    }

    if (options.body) {
      const bodyEl = modal.querySelector('.modal-body');
      if (bodyEl) bodyEl.innerHTML = options.body;
    }

    modal.classList.add('show');
  },

  // SQL Explorer Editor Terminal Interaction
  setupSQLExplorer() {
    const queryItems = document.querySelectorAll('.query-card-item');
    const codeWindow = document.querySelector('.sql-editor-window');
    const executeBtn = document.querySelector('.btn-execute-query');
    const resultsContainer = document.getElementById('sql-results-table-container');

    if (!queryItems.length || !codeWindow || !executeBtn || !resultsContainer) return;

    // Highlighting parser wrapper for beautiful SQL text representation inside UI
    const highlightSQL = (sqlText) => {
      return sqlText
        .replace(/\b(SELECT|FROM|WHERE|GROUP BY|ORDER BY|NTILE|OVER|ROUND|AVG|COUNT|SUM|CASE|WHEN|THEN|ELSE|END|AS|NTILE|DESC|ASC|MIN|MAX|ROUND)\b/g, '<span class="sql-keyword">$1</span>')
        .replace(/('[^']*')/g, '<span class="sql-string">$1</span>')
        .replace(/\b(\d+)\b/g, '<span class="sql-number">$1</span>')
        .replace(/(\b[a-zA-Z_]+\b)(?=\s*,|\s+AS|\s+ON|\s+JOIN|\s+FROM)/g, '<span class="sql-column">$1</span>');
    };

    let activeQueryData = null;

    // Setup SQL Query selection cards click
    queryItems.forEach(item => {
      item.addEventListener('click', () => {
        queryItems.forEach(card => card.classList.remove('active'));
        item.classList.add('active');

        const queryId = item.getAttribute('data-query-id');
        const queries = window.BankLensSQLQueries || window.BankLensMockData.sqlExplorer;
        const matched = queries.find(q => q.id === queryId);

        if (matched) {
          activeQueryData = matched;
          codeWindow.innerHTML = highlightSQL(matched.sql);
          
          // Clear results view back to initial empty state before run
          resultsContainer.innerHTML = `
            <div class="empty-state">
              <div class="empty-state-icon"><i data-lucide="play-circle"></i></div>
              <h4 class="empty-state-title">Query Ready to Run</h4>
              <p class="empty-state-desc">Click the 'Execute Query' button to load the aggregated repository views.</p>
            </div>
          `;
          if (window.lucide && typeof window.lucide.createIcons === 'function') {
            window.lucide.createIcons();
          }
        }
      });
    });

    // Run query execution skeleton action
    executeBtn.addEventListener('click', () => {
      if (!activeQueryData) return;

      // Disable button during execution
      executeBtn.disabled = true;
      executeBtn.innerHTML = `<i data-lucide="loader-2" class="animated pulse-glow-danger" style="animation: skeleton-pulse 1.5s infinite linear;"></i> Running...`;
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }

      // Display loading skeleton in table area
      resultsContainer.innerHTML = `
        <div class="p-6">
          <div class="skeleton skeleton-title"></div>
          <div class="skeleton skeleton-text" style="width: 90%"></div>
          <div class="skeleton skeleton-text" style="width: 95%"></div>
          <div class="skeleton skeleton-text" style="width: 80%"></div>
        </div>
      `;

      setTimeout(() => {
        // Load the dummy table
        let headerHTML = '';
        activeQueryData.headers.forEach(h => {
          headerHTML += `<th>${h}</th>`;
        });

        let rowsHTML = '';
        activeQueryData.rows.forEach(row => {
          rowsHTML += '<tr>';
          row.forEach(cell => {
            rowsHTML += `<td>${cell}</td>`;
          });
          rowsHTML += '</tr>';
        });

        resultsContainer.innerHTML = `
          <div class="card table-card animated fade-in">
            <div class="table-header-row">
              <div>
                <h4 class="card-title">Console Output: SUCCESS</h4>
                <p class="text-xs color-muted mt-1">Returned ${activeQueryData.rows.length} rows in 14ms</p>
              </div>
              <span class="badge badge-success">Done</span>
            </div>
            <div class="table-wrapper">
              <table>
                <thead>
                  <tr>${headerHTML}</tr>
                </thead>
                <tbody>
                  ${rowsHTML}
                </tbody>
              </table>
            </div>
          </div>
        `;

        // Restore execute button state
        executeBtn.disabled = false;
        executeBtn.innerHTML = `<i data-lucide="play"></i> Execute Query`;
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
          window.lucide.createIcons();
        }
      }, 700);
    });

    // Auto-select first item on page load
    if (queryItems.length > 0) {
      queryItems[0].click();
    }
  }
};

// Export to window
window.BankLensComponents = BankLensComponents;
