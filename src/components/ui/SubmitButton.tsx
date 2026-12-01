'use client';
import { useFormStatus } from 'react-dom';

/** A form's submit button that is disabled and relabelled while the form's action runs. */
export default function SubmitButton(props: { className: string; pendingText: string; children: string }) {
  const { pending } = useFormStatus();
  return (
    <button className={props.className} disabled={pending}>
      {pending ? props.pendingText : props.children}
    </button>
  );
}
