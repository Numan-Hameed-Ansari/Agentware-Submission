import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { emails as seed } from '../data/data.js'

const InboxContext = createContext(null)
export const useInbox = () => useContext(InboxContext)

// Single source of truth for emails, shared by the Inbox, Sidebar and Overview.
export function InboxProvider({ children }) {
  const [emails, setEmails] = useState(seed)

  // patch(ids, changes) updates one or many emails. `changes` can be an object or a function(email).
  const patch = useCallback((ids, changes) => {
    const set = new Set([].concat(ids))
    setEmails((list) => list.map((e) => (set.has(e.id) ? { ...e, ...(typeof changes === 'function' ? changes(e) : changes) } : e)))
  }, [])

  const value = useMemo(() => {
    const inbox = emails.filter((e) => e.folder === 'inbox')
    return { emails, patch, unread: inbox.filter((e) => !e.read).length, inboxTotal: inbox.length }
  }, [emails, patch])

  return <InboxContext.Provider value={value}>{children}</InboxContext.Provider>
}
