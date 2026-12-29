import React, { useEffect, useState } from 'react';
import { FLOOR_TIERS } from '../data/residences';
import { CheckCircle2, Mail, Calendar, ShieldCheck } from 'lucide-react';

interface Props {
  preselectedResidence: string;
}

interface BookingResponse {
  ok: boolean;
  reference: string;
  residence: string;
  viewingFormat: string;
  preferredDate: string;
  preferredTime: string;
  emailSent: boolean;
  emailStatus: string;
}

export const PrivateShowingForm: React.FC<Props> = ({ preselectedResidence }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [residence, setResidence] = useState(
    preselectedResidence || `${FLOOR_TIERS[0].name} (${FLOOR_TIERS[0].levels})`
  );
  const [viewingFormat, setViewingFormat] = useState('Private Presentation Gallery');
  const [preferredDate, setPreferredDate] = useState('2027-01-15');
  const [preferredTime, setPreferredTime] = useState('4:00 PM — Golden Hour');
  const [represented, setRepresented] = useState('no');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<BookingResponse | null>(null);

  useEffect(() => {
    if (preselectedResidence) setResidence(preselectedResidence);
  }, [preselectedResidence]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const resp = await fetch('/api/showings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          residence,
          viewingFormat,
          preferredDate,
          preferredTime,
          represented,
          notes,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data.error || 'Unable to reserve showing. Please verify your details.');
      } else {
        setConfirmed(data);
      }
    } catch {
      setError('Network error while connecting to the private client desk.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="showing" className="bg-limestone text-ink py-20 sm:py-28">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-12 gap-12 items-start">
          {/* Editorial Left Column */}
          <div className="lg:col-span-5 space-y-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-brass">
              06 / Private Client Desk
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-light leading-[1.06] text-ink">
              Arrange a Private Showing
            </h2>
            <p className="text-sm sm:text-base text-stone font-light leading-relaxed">
              The Halden &amp; Vale Presentation Gallery at 1188 West Waterfront Promenade is open strictly by private appointment. Experience full-scale Roman travertine &amp; Calacatta Viola finishes alongside live sunset sightline simulations.
            </p>

            <div className="pt-4 space-y-4 border-t hairline-light text-sm">
              <div className="flex items-start gap-3">
                <Calendar className="w-4 h-4 text-brass mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-ink">Gallery Hours</p>
                  <p className="text-stone font-light">Daily 10:00 AM – 7:00 PM PST · Evening golden-hour viewings by request</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-brass mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-ink">Discrete Valet &amp; Seaplane Transfers</p>
                  <p className="text-stone font-light">Private subterranean valet arrival or direct escort from Vancouver Harbour Flight Centre</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-brass mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-ink">Instant Dossier Confirmation</p>
                  <p className="text-stone font-light">Receive your appointment reference and architectural dossier immediately upon submission</p>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Form / Confirmation Card */}
          <div className="lg:col-span-7 bg-travertine border border-ink/12 p-6 sm:p-10 shadow-sm">
            {confirmed ? (
              <div className="space-y-6 py-4">
                <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 bg-emerald-900/10 border border-emerald-900/25 text-emerald-900 font-mono text-[11px] uppercase tracking-[0.18em]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Private Showing Reserved</span>
                </div>
                <h3 className="font-serif text-3xl sm:text-4xl font-light text-ink">
                  We Look Forward to Welcoming You
                </h3>
                <p className="text-sm text-stone font-light leading-relaxed">
                  Your private appointment has been recorded with our Coal Harbour client desk.{' '}
                  {confirmed.emailSent
                    ? 'A confirmation dossier has been dispatched to your email address.'
                    : 'Please keep your appointment reference below for valet arrival.'}
                </p>

                <div className="bg-limestone border border-ink/12 p-6 space-y-2.5 font-mono text-xs">
                  <div className="flex justify-between">
                    <span className="text-stone uppercase">Reference</span>
                    <span className="text-ink font-medium">{confirmed.reference}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone uppercase">Residence</span>
                    <span className="text-ink">{confirmed.residence}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone uppercase">Format</span>
                    <span className="text-ink">{confirmed.viewingFormat}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone uppercase">Schedule</span>
                    <span className="text-ink">
                      {confirmed.preferredDate} · {confirmed.preferredTime}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setConfirmed(null);
                    setFullName('');
                    setEmail('');
                    setPhone('');
                    setNotes('');
                  }}
                  className="px-6 py-3 border border-ink text-ink text-xs uppercase tracking-[0.18em] hover:bg-ink hover:text-travertine transition-colors"
                >
                  Schedule Another Appointment
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="s-name" className="block font-mono text-[10px] uppercase tracking-[0.18em] text-stone mb-2">
                      Full Name *
                    </label>
                    <input
                      id="s-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Claire Beaumont"
                      className="w-full bg-limestone border border-ink/15 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-brass"
                    />
                  </div>
                  <div>
                    <label htmlFor="s-email" className="block font-mono text-[10px] uppercase tracking-[0.18em] text-stone mb-2">
                      Email Address *
                    </label>
                    <input
                      id="s-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="claire@domain.com"
                      className="w-full bg-limestone border border-ink/15 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-brass"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="s-phone" className="block font-mono text-[10px] uppercase tracking-[0.18em] text-stone mb-2">
                      Telephone (Optional)
                    </label>
                    <input
                      id="s-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (604) 555-0194"
                      className="w-full bg-limestone border border-ink/15 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-brass"
                    />
                  </div>
                  <div>
                    <label htmlFor="s-format" className="block font-mono text-[10px] uppercase tracking-[0.18em] text-stone mb-2">
                      Viewing Format
                    </label>
                    <select
                      id="s-format"
                      value={viewingFormat}
                      onChange={(e) => setViewingFormat(e.target.value)}
                      className="w-full bg-limestone border border-ink/15 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-brass"
                    >
                      <option>Private Presentation Gallery</option>
                      <option>Live 3D Virtual Walkthrough</option>
                      <option>Seaplane / Helicopter Arrival</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="s-residence" className="block font-mono text-[10px] uppercase tracking-[0.18em] text-stone mb-2">
                    Residence of Interest
                  </label>
                  <select
                    id="s-residence"
                    value={residence}
                    onChange={(e) => setResidence(e.target.value)}
                    className="w-full bg-limestone border border-ink/15 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-brass"
                  >
                    {FLOOR_TIERS.map((t) => (
                      <option key={t.id} value={`${t.name} (${t.levels})`}>
                        {t.name} ({t.levels}) — {t.priceLabel} CAD
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="s-date" className="block font-mono text-[10px] uppercase tracking-[0.18em] text-stone mb-2">
                      Preferred Date *
                    </label>
                    <input
                      id="s-date"
                      type="date"
                      required
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full bg-limestone border border-ink/15 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-brass"
                    />
                  </div>
                  <div>
                    <label htmlFor="s-time" className="block font-mono text-[10px] uppercase tracking-[0.18em] text-stone mb-2">
                      Preferred Time (PST)
                    </label>
                    <select
                      id="s-time"
                      value={preferredTime}
                      onChange={(e) => setPreferredTime(e.target.value)}
                      className="w-full bg-limestone border border-ink/15 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-brass"
                    >
                      <option>10:30 AM — Morning Light</option>
                      <option>1:30 PM — Afternoon</option>
                      <option>4:00 PM — Golden Hour</option>
                      <option>6:00 PM — Harbour Twilight</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="s-notes" className="block font-mono text-[10px] uppercase tracking-[0.18em] text-stone mb-2">
                    Notes or Advisor Representation
                  </label>
                  <textarea
                    id="s-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share any preferred floor heights, marina berth requirements, or broker details..."
                    className="w-full bg-limestone border border-ink/15 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-brass resize-none"
                  />
                </div>

                <div className="flex items-center gap-6 text-xs text-stone">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="represented"
                      value="no"
                      checked={represented === 'no'}
                      onChange={() => setRepresented('no')}
                      className="accent-brass"
                    />
                    <span>Private Principal</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="represented"
                      value="yes"
                      checked={represented === 'yes'}
                      onChange={() => setRepresented('yes')}
                      className="accent-brass"
                    />
                    <span>Represented by Real Estate Advisor</span>
                  </label>
                </div>

                {error && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3.5 py-2.5">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 bg-ink text-travertine text-xs uppercase tracking-[0.22em] hover:bg-brass transition-colors disabled:opacity-60"
                >
                  {submitting ? 'Confirming Reservation...' : 'Confirm Private Showing'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
