import { Paper } from "@mui/material";
import "./ListCard.css";

// A white card for long lists. The toolbar (search, buttons, category chips) always stays on top,
// and only the list underneath scrolls, so nothing disappears when there are hundreds of rows.
export default function ListCard({ toolbar, className = "", children }) {
  return (
    <Paper elevation={0} className={`list-card ${className}`}>
      <div className="list-card-toolbar">{toolbar}</div>
      <div className="list-card-body">{children}</div>
    </Paper>
  );
}
