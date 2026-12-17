import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { getLoanStatus } from "../api/member";
import { getRequestCounts } from "../api/staff";

const REFRESH_MS = 30000;

// Returns { message }. message is null when there is nothing new.
export function useNotifications(role, userId) {
  const { pathname } = useLocation();
  const key = `booknest-seen-${role}-${userId}`;
  // the page that "clears" the notification once the person has opened it
  const watchedPage = role === "member" ? "/member/loan-status" : `/${role}/issue-return`;

  const [current, setCurrent] = useState({ signature: "", message: "" });
  const [seen, setSeen] = useState(() => localStorage.getItem(key) ?? "");

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        let next = { signature: "", message: "" };

        if (role === "member") {
          const status = await getLoanStatus();
          const ready = status.holds.filter((h) => h.status === "ready");
          if (ready.length > 0) {
            next = {
              signature: ready.map((h) => h.id).join(","),
              message: "A book you reserved is now available, check your Borrow Status!",
            };
          }
        } else {
          const c = await getRequestCounts();
          if (c.borrow > 0 || c.return > 0) {
            const what = c.borrow > 0 && c.return > 0 ? "Borrow and return requests have"
              : c.borrow > 0 ? "A borrow request has" : "A return request has";
            next = { signature: `${c.borrow}:${c.return}`, message: `${what} been posted, check Issue & Return!` };
          }
        }
        if (ignore) return;
        setCurrent(next);

        // being on the watched page counts as "seen"
        if (pathname === watchedPage && next.signature) {
          localStorage.setItem(key, next.signature);
          setSeen(next.signature);
        }
      } catch {
        /* the bell is optional, so a failed check is ignored */
      }
    }

    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => {
      ignore = true;
      clearInterval(timer);
    };
  }, [role, pathname, key, watchedPage]);

  const unread = current.signature && current.signature !== seen;
  return { message: unread ? current.message : null };
}