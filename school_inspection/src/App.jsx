import React, { useState } from 'react'
import classes from './App.module.css'

const sections = [
    { id: 'inspections', label: 'Inspections' },
    { id: 'visit-planner', label: 'Visit Planner' },
    { id: 'analytics', label: 'Analytics' },
]

// Testkommentar
const MyApp = () => {
    const [activeSection, setActiveSection] = useState(sections[0].id)
    const activeLabel =
        sections.find((section) => section.id === activeSection)?.label ??
        sections[0].label

    return (
        <div className={classes.container}>
            <aside className={classes.sidebar}>
                <nav className={classes.navigation} aria-label="Main navigation">
                    {sections.map((section) => (
                        <button
                            key={section.id}
                            type="button"
                            className={`${classes.navigationItem} ${
                                activeSection === section.id
                                    ? classes.navigationItemActive
                                    : ''
                            }`}
                            aria-current={
                                activeSection === section.id ? 'page' : undefined
                            }
                            onClick={() => setActiveSection(section.id)}
                        >
                            {section.label}
                        </button>
                    ))}
                </nav>
            </aside>
            <main className={classes.content}>
                <h1>{activeLabel}</h1>
            </main>
        </div>
    )
}

export default MyApp
