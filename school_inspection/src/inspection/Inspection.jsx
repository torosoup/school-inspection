import React, { useState } from 'react';
import classes from './Inspection.module.css';

// --- DUMMYDATA ---
const DUMMY_UPCOMING_INSPECTIONS = [
  { id: 'u1', school: 'Atta Awun Islamic LBS', type: 'Follow-up', date: '2026-09-15' },
  { id: 'u2', school: 'Atta Awun Islamic LBS', type: 'Routine', date: '2026-09-15' },
  { id: 'u3', school: 'Atta Awun Islamic LBS', type: 'Routine', date: '2026-09-15' },
  { id: 'u4', school: 'Atta Awun Islamic LBS', type: 'Routine', date: '2026-09-15' },
  { id: 'u5', school: 'Atta Awun Islamic LBS', type: 'Follow-up', date: '2026-09-15' },
  { id: 'u6', school: 'Atta Awun Islamic LBS', type: 'Follow-up', date: '2026-09-15' },
  { id: 'u7', school: 'Atta Awun Islamic LBS', type: 'Follow-up', date: '2026-09-15' },
  { id: 'u8', school: 'Atta Awun Islamic LBS', type: 'Follow-up', date: '2026-09-15' },
];

const DUMMY_UNFINISHED_INSPECTIONS = [
  { id: 'uf1', school: 'Atta Awun Islamic LBS', type: 'Follow-up', date: '2026-09-15', selected: false },
  { id: 'uf2', school: 'Atta Awun Islamic LBS', type: 'Routine', date: '2026-09-15', selected: false },
  { id: 'uf3', school: 'Atta Awun Islamic LBS', type: 'Routine', date: '2026-09-15', selected: false },
  { id: 'uf4', school: 'Atta Awun Islamic LBS', type: 'Routine', date: '2026-09-15', selected: true },
  { id: 'uf5', school: 'Atta Awun Islamic LBS', type: 'Follow-up', date: '2026-09-15', selected: false },
  { id: 'uf6', school: 'Atta Awun Islamic LBS', type: 'Follow-up', date: '2026-09-15', selected: false },
  { id: 'uf7', school: 'Atta Awun Islamic LBS', type: 'Follow-up', date: '2026-09-15', selected: false },
  { id: 'uf8', school: 'Atta Awun Islamic LBS', type: 'Follow-up', date: '2026-09-15', selected: false },
];

// TODO: have to add active page the same way as in app.jsx to add other pages under Inspection
export function Inspection() {
  const [activeTab, setActiveTab] = useState('Current');
  const [unfinishedList, setUnfinishedList] = useState(DUMMY_UNFINISHED_INSPECTIONS);

  const selectedCount = unfinishedList.filter((item) => item.selected).length;

  const toggleSelect = (id) => {
    setUnfinishedList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, selected: !item.selected } : item))
    );
  };

  return (
    <div className={classes.container}>
      {/* OVERSKRIFT & HOVED-TABS */}
      <div className={classes.headerSection}>
        <h1>Inspections</h1>
        <p className={classes.subtitle}>Your Overview</p>

        <div className={classes.tabsWrapper}>
          <div className={classes.tabsContainer}>
            {['Current', 'History', 'Your Schools'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`${classes.tabBtn} ${activeTab === tab ? classes.activeTab : ''}`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* GRID MED DE TO TABELLENE */}
      <div className={classes.gridContainer}>
        
        {/* SEKSJON 1: UPCOMING INSPECTIONS */}
        <div className={classes.card}>
          <div className={classes.cardHeader}>
            <h2 className={classes.cardTitle}>Upcoming Inspections</h2>
            <button className={classes.planBtn}>
              Plan Inspection
            </button>
          </div>

          {/* FILTRERING */}
          <div className={classes.filterBar}>
            <div className={classes.filterGroup}>
              <span>Type</span>
              <select className={classes.select}>
                <option>All</option>
                <option>Routine</option>
                <option>Follow-up</option>
              </select>
            </div>
            <button className={classes.moreFiltersBtn}>
              <span>More filters</span> ▾
            </button>
          </div>

          {/* TABELL - UPCOMING */}
          <div className={classes.tableWrapper}>
            <table className={classes.table}>
              <thead>
                <tr className={classes.tableHeaderRow}>
                  <th className={classes.thCenter}><input type="checkbox" /></th>
                  <th className={classes.th}>Schools</th>
                  <th className={classes.th}>Type</th>
                  <th className={classes.th}>Inspection Date</th>
                  <th className={classes.thCenter}>Handling</th>
                </tr>
              </thead>
              <tbody>
                {DUMMY_UPCOMING_INSPECTIONS.map((row) => (
                  <tr key={row.id} className={classes.tr}>
                    <td className={classes.tdCenter}><input type="checkbox" /></td>
                    <td className={classes.tdSchool}>{row.school}</td>
                    <td className={classes.td}>{row.type}</td>
                    <td className={classes.td}>{row.date}</td>
                    <td className={classes.tdCenter}>
                      <button className={classes.startBtn}>Start</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* PAGINERING */}
          <div className={classes.pagination}>
            <span>Page 10 of 21, items 451-500 of 1038</span>
            <select className={classes.pageSelect}>
              <option>Page 10</option>
            </select>
            <button className={classes.pageBtn} disabled>&lt; Previous</button>
            <button className={classes.pageBtn}>Next &gt;</button>
          </div>
        </div>

        {/* SEKSJON 2: UNFINISHED INSPECTIONS */}
        <div className={classes.card}>
          <div className={classes.cardHeader}>
            <h2 className={classes.cardTitle}>Unfinished Inspections</h2>
          </div>

          {/* BATCH ACTION BAR */}
          <div className={classes.actionBar}>
            <div className={classes.actionLeft}>
              <span className={classes.actionSelectedCount}>{selectedCount} selected</span>
              <button className={classes.actionLink}>Cancel</button>
              <button className={classes.actionLink}>Deselect all</button>
            </div>
            <button className={classes.deleteBtn}>Delete</button>
          </div>

          {/* TABELL - UNFINISHED */}
          <div className={classes.tableWrapper}>
            <table className={classes.table}>
              <thead>
                <tr className={classes.tableHeaderRow}>
                  <th className={classes.thCenter}><input type="checkbox" /></th>
                  <th className={classes.th}>Schools</th>
                  <th className={classes.th}>Type</th>
                  <th className={classes.th}>Inspection Date</th>
                  <th className={classes.thCenter}>Handling</th>
                </tr>
              </thead>
              <tbody>
                {unfinishedList.map((row) => (
                  <tr 
                    key={row.id} 
                    className={`${classes.tr} ${row.selected ? classes.selectedTr : ''}`}
                  >
                    <td className={classes.tdCenter}>
                      <input
                        type="checkbox"
                        checked={row.selected}
                        onChange={() => toggleSelect(row.id)}
                      />
                    </td>
                    <td className={classes.tdSchool}>{row.school}</td>
                    <td className={classes.td}>{row.type}</td>
                    <td className={classes.td}>{row.date}</td>
                    <td className={classes.tdCenter}>
                      <button className={classes.continueBtn}>Continue</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* PAGINERING */}
          <div className={classes.pagination}>
            <span>Page 10 of 21, items 451-500 of 1038</span>
            <select className={classes.pageSelect}>
              <option>Page 10</option>
            </select>
            <button className={classes.pageBtn} disabled>&lt; Previous</button>
            <button className={classes.pageBtn}>Next &gt;</button>
          </div>
        </div>
      </div>
    </div>
  );
}