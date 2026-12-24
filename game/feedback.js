// The form Feedback of the main menu (the screen `feedback`): ratings, a message and an e-mail, sent only by its button. Everybody can send it, also those who have not allowed the progress to be sent, because here they do it themselves.
// The screen draws everything but the text being written: a canvas has no text field, so real ones lie over the frames that ui/form.js draws. What is written stays until it is sent or the page is closed
// The screen reads data.feedback: { rates: { id: 1 to 5 }, topic, sent, note: what is said over the buttons, bad: it is a trouble, busy, boxes: { name: where a field was drawn } }
import { LONGEST } from '../data/feedback.js';
import { tr } from '../lang/index.js';

const MAIL = /^\S+@\S+\.\S+$/;
const fresh = () => ({ rates: {}, topic: 'opinion', sent: false, note: '', bad: false, busy: false, boxes: {} });

// send(event, answers) = from game/telemetry.js, tells how it went: 'sent' | 'off' | 'lost'
export function createFeedback(root, stage, send) {
  const { data } = stage, fields = { text: document.createElement('textarea'), mail: document.createElement('input') };
  let open = false;
  data.feedback = fresh();
  fields.mail.type = 'email'; fields.mail.autocomplete = 'email';
  for (const [name, field] of Object.entries(fields)) {
    Object.assign(field, { className: 'feedback-field', maxLength: LONGEST[name], hidden: true, spellcheck: false });
    field.addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Enter' && name === 'mail') { e.preventDefault(); e.stopPropagation(); stage.paper.focus({ preventScroll: true }); } });
    field.addEventListener('input', () => { if (data.feedback.bad) say(''); });
    root.append(field);
  }
  function say(note, bad = false) { Object.assign(data.feedback, { note, bad }); }
  function hide() { for (const field of Object.values(fields)) field.hidden = true; }
  return {
    // With every screen that opens
    turn(id) {
      open = id === 'feedback';
      if (!open) return hide();
      if (data.feedback.sent) data.feedback = fresh();
      else if (!data.feedback.busy) say('');
      fields.text.setAttribute('aria-label', tr('Tvoje zpráva')); fields.mail.setAttribute('aria-label', tr('E-mail'));
    },
    // Lays the fields over their frames, with every picture
    place() {
      if (!open) return;
      const { boxes, sent, busy } = data.feedback, { paper } = stage, k = paper.offsetWidth / stage.size.w;
      for (const [name, field] of Object.entries(fields)) {
        const b = boxes[name];
        field.hidden = !b || sent;
        if (field.hidden) continue;
        const style = { left: paper.offsetLeft + b.x * k + 'px', top: paper.offsetTop + b.y * k + 'px', width: b.w * k + 'px', height: b.h * k + 'px', fontSize: 11 * k + 'px', padding: `${(name === 'text' ? 4 : 0) * k}px ${6 * k}px` };
        for (const [key, value] of Object.entries(style)) if (field.style[key] !== value) field.style[key] = value;
        field.readOnly = busy;
      }
    },
    write(name) { fields[name].focus(); },
    async send() {
      const form = data.feedback, text = fields.text.value.trim(), mail = fields.mail.value.trim();
      if (form.busy || form.sent) return;
      if (!text && !Object.keys(form.rates).length) return say(tr('OHODNOŤ ASPOŇ JEDNU VĚC, NEBO NĚCO NAPIŠ'), true);
      if (mail && !MAIL.test(mail)) return say(tr('E-MAIL NENÍ CELÝ'), true);
      form.busy = true;
      say(tr('ODESÍLÁ SE'));
      const how = await send('feedback_sent', { ...form.rates, ...text && { topic: form.topic, text }, ...mail && { mail } });
      form.busy = false;
      if (how === 'off') return say(tr('V REŽIMU VÝVOJÁŘE SE NIC NEPOSÍLÁ'), true);
      if (how === 'lost') return say(tr('NEODESLALO SE, ZKUS TO ZNOVU NEBO VYPNI BLOKOVÁNÍ REKLAM'), true);
      form.sent = true;
      say('');
      for (const field of Object.values(fields)) field.value = '';
      stage.sfx.play('unlock');
      if (open) stage.paper.focus({ preventScroll: true });
    }
  };
}
