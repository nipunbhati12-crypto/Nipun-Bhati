/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, Phone, MapPin, CheckCircle2, ChevronDown, Award, ShieldCheck, Heart } from 'lucide-react';

export default function BrandAboutContact() {
  const [ticket, setTicket] = useState({
    name: '',
    email: '',
    topic: 'Assistance',
    message: ''
  });
  const [success, setSuccess] = useState<boolean>(false);

  // Accordion faq triggers
  const [faqOpen, setFaqOpen] = useState<number | null>(null);

  const faqs = [
    { q: "Where does Urban Style source its fabrics?", a: "We utilize 100% fine mulberry silk, organic Normandy flax linen, and 480GSM double-brushed loopback cotton sourced under strictly verified environmental protocols." },
    { q: "What is your standard shipping rate?", a: "We provide complimentary express shipping on all orders over $150 worldwide. For other selections, we charge a flat $15 logistics dispatch fee." },
    { q: "Can I customized orders or request sizing alignments?", a: "Our flagships offer on-site tailoring services. For digital orders, please consult our interactive AI Direct Stylist for visual combinations and fit recommendations!" }
  ];

  const handleTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticket.message.trim()) return;

    setSuccess(true);
    setTicket({ name: '', email: '', topic: 'Assistance', message: '' });
  };

  return (
    <div id="brand-about-contact-page" className="py-12 bg-[#fdfdfb]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        
        {/* EDITORIAL STORY ROW SPLIT */}
        <div id="brand-our-story-section" className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center text-left">
          
          <div className="space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-beige/25 text-brand-bronze rounded-full text-[10px] tracking-wider uppercase font-mono border border-brand-beige/40">
              <Award size={11} className="text-brand-bronze" /> Established in New York, 2026
            </div>
            
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-brand-charcoal tracking-tight">
              Honoring Spatial Balance <br />
              <span className="font-serif italic font-normal text-brand-bronze">And Architectural Form</span>
            </h2>

            <p className="text-sm font-sans text-brand-charcoal/70 leading-relaxed">
              At Urban Style, our mission is to synthesize the sleek streetwear silhouette of Nike, the accessible modernism of Zara, and the luxury fabric standards of global high fashion into a single cohesive, accessible digital marketplace.
            </p>

            <p className="text-xs font-mono text-brand-charcoal/50 leading-relaxed border-l-2 border-brand-bronze pl-4">
              "We reject the speed of contemporary trends, crafting minimalist garments that look, move, and fit exceptionally — engineered with the help of Gemini AI technology to tailor catalog combinations bespoke to your unique wardrobe climate."
            </p>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-brand-charcoal/5 text-center">
              <div>
                <span className="block text-xl font-serif font-bold text-brand-charcoal">480GSM</span>
                <span className="block text-[9px] font-mono uppercase text-brand-charcoal/40 mt-1">Density Fleeces</span>
              </div>
              <div>
                <span className="block text-xl font-serif font-bold text-brand-charcoal">100% Cotton</span>
                <span className="block text-[9px] font-mono uppercase text-brand-charcoal/40 mt-1">Organic Wefts</span>
              </div>
              <div>
                <span className="block text-xl font-serif font-bold text-brand-charcoal">AI Native</span>
                <span className="block text-[9px] font-mono uppercase text-brand-charcoal/40 mt-1">Stylist Curation</span>
              </div>
            </div>
          </div>

          <div className="relative aspect-[4/3] rounded-sm bg-brand-sand/50 overflow-hidden border border-brand-charcoal/5">
            <img
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1200&auto=format&fit=crop"
              alt="Urban style tailoring workspace background"
              className="w-full h-full object-cover object-center"
              referrerPolicy="no-referrer"
            />
          </div>

        </div>

        {/* FREQUENTLY ASKED ACCORDION FAQ BLOCK */}
        <div id="brand-faq-accordion" className="max-w-3xl mx-auto text-left">
          <div className="text-center mb-8">
            <span className="text-[10px] font-mono text-brand-bronze uppercase tracking-widest font-bold">HELP & ASSISTANCE HELPDESK</span>
            <h3 className="text-xl font-serif font-bold text-brand-charcoal mt-1">Frequently Asked Guidelines</h3>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, index) => {
              const open = faqOpen === index;
              return (
                <div id={`faq-accord-${index}`} key={index} className="bg-white border border-brand-charcoal/5 rounded-sm">
                  <button
                    id={`faq-btn-${index}`}
                    onClick={() => setFaqOpen(open ? null : index)}
                    className="w-full p-4 flex justify-between items-center text-xs font-bold text-brand-charcoal font-serif hover:bg-brand-sand/10 transition-colors uppercase cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown size={14} className={`transform transition-transform ${open ? 'rotate-180 text-brand-bronze' : 'text-brand-charcoal/30'}`} />
                  </button>
                  {open && (
                    <div id={`faq-ans-${index}`} className="p-4 pt-1 text-xs text-brand-charcoal/70 leading-relaxed font-sans border-t border-brand-charcoal/5 bg-brand-sand/10">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* SECURE CONTACT TICKET SUBMIT FORM */}
        <div id="brand-contact-section" className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch text-left">
          
          <div className="lg:col-span-4 bg-[#000000] text-[#fdfdfb] p-6 sm:p-8 rounded-sm flex flex-col justify-between">
            <div className="space-y-6">
              <div>
                <span className="text-[9px] font-mono tracking-wider text-brand-beige uppercase">GET IN TOUCH</span>
                <h3 className="text-xl font-serif font-bold mt-1">Retail Flagships</h3>
              </div>

              <div className="space-y-4 text-xs font-sans text-brand-sand/75">
                <div className="flex gap-3">
                  <MapPin size={15} className="text-brand-beige shrink-0" />
                  <p>476 Broadway, <br />Soho New York, NY 10013</p>
                </div>

                <div className="flex gap-3">
                  <Phone size={15} className="text-brand-beige shrink-0" />
                  <p>+1 (212) 555-8971</p>
                </div>

                <div className="flex gap-3">
                  <Mail size={15} className="text-brand-beige shrink-0" />
                  <p>liaison@urbanstyle.com</p>
                </div>
              </div>
            </div>

            <div className="border-t border-[#fdfdfb]/10 pt-6 mt-8 text-[10px] font-mono text-brand-beige/40">
              © 2026 Urban Style. All tailoring patterns protected.
            </div>
          </div>

          <div className="lg:col-span-8 bg-white border border-brand-charcoal/5 p-6 sm:p-8 rounded-sm">
            <span className="block text-[10px] uppercase font-mono tracking-widest text-brand-bronze font-bold mb-2">DIGITAL CONCIERGE TRANSMISSION</span>
            <h3 className="text-lg font-serif font-bold text-brand-charcoal mb-6">Leave A Message</h3>

            {success ? (
              <div id="contact-success-ticket" className="bg-green-50 border border-green-200 text-green-800 p-6 rounded-sm text-center space-y-2">
                <CheckCircle2 size={32} className="mx-auto text-green-600 animate-pulse" />
                <h4 className="font-serif font-bold text-sm">Secure Transmission Complete</h4>
                <p className="text-xs text-brand-charcoal/60 leading-relaxed max-w-md mx-auto">
                  Your ticket has been dispatched to our liaison officer. We value spatial balance and will respond within 4 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleTicketSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label id="ct-name" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1">Your Full Name</label>
                    <input
                      id="ct-name-input"
                      type="text"
                      required
                      value={ticket.name}
                      onChange={(e) => setTicket({ ...ticket, name: e.target.value })}
                      placeholder="e.g. John Doe"
                      className="w-full bg-[#fdfdfb] border border-brand-charcoal/10 rounded-sm p-3 outline-none focus:border-brand-charcoal transition-colors text-xs text-[#121212]"
                    />
                  </div>

                  <div>
                    <label id="ct-email" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1">Your Email</label>
                    <input
                      id="ct-email-input"
                      type="email"
                      required
                      value={ticket.email}
                      onChange={(e) => setTicket({ ...ticket, email: e.target.value })}
                      placeholder="e.g. john@email.com"
                      className="w-full bg-[#fdfdfb] border border-brand-charcoal/10 rounded-sm p-3 outline-none focus:border-brand-charcoal transition-colors text-xs text-[#121212]"
                    />
                  </div>
                </div>

                <div>
                  <label id="ct-topic" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1">Inquiry Topic</label>
                  <select
                    id="ct-topic-select"
                    value={ticket.topic}
                    onChange={(e) => setTicket({ ...ticket, topic: e.target.value })}
                    className="w-full bg-[#fdfdfb] border border-brand-charcoal/10 rounded-sm p-3 outline-none focus:border-brand-charcoal text-xs text-[#121212]"
                  >
                    <option value="Assistance">Order Shipping Assistance</option>
                    <option value="Return">Returns & Fits Adjustments</option>
                    <option value="Collaboration">Editorial PR Collaboration</option>
                  </select>
                </div>

                <div>
                  <label id="ct-msg" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1">Message Text</label>
                  <textarea
                    id="ct-msg-input"
                    rows={4}
                    required
                    value={ticket.message}
                    onChange={(e) => setTicket({ ...ticket, message: e.target.value })}
                    placeholder="Describe your fitting requirements or return needs explicitly..."
                    className="w-full bg-[#fdfdfb] border border-brand-charcoal/10 rounded-sm p-3 outline-none focus:border-brand-charcoal text-xs text-[#121212] leading-relaxed"
                  />
                </div>

                <button
                  id="submit-ticket-btn"
                  type="submit"
                  className="px-8 py-3 bg-brand-charcoal hover:bg-black text-[#fdfdfb] uppercase tracking-[0.2em] text-[10px] font-semibold transition-all cursor-pointer shadow-md"
                >
                  Dispatch Transmission
                </button>
              </form>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
