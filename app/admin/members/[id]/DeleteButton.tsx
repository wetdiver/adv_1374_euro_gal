"use client";

import { deleteMemberAction } from "../../actions";

export default function DeleteButton({ id }: { id: string }) {
  return (
    <form
      action={deleteMemberAction}
      onSubmit={(e) => {
        if (!confirm("Delete this member and all their photos? This can't be undone.")) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button className="btn btn-danger">Delete</button>
    </form>
  );
}
