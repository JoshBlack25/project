import { useState, useEffect } from "react"
import { supabase } from "../services/supabaseClient"
import DatePicker from "react-datepicker"
import "react-datepicker/dist/react-datepicker.css"
import PhoneInput from "react-phone-input-2"
import "react-phone-input-2/lib/style.css"
import { format } from "date-fns"

const ALL_SESSIONS = ["breakfast", "lunch", "dinner"]

function EnquiryForm() {

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    eventDate: null,
    session: "",
    guests: "",
    message: ""
  })

  const [availableSessions, setAvailableSessions] = useState([])
  const [loading, setLoading] = useState(false)

  // Fetch booked sessions when date changes
  useEffect(() => {
    if (formData.eventDate) {
      fetchSessions(formData.eventDate)
    }
  }, [formData.eventDate])

  const fetchSessions = async (date) => {
    const formattedDate = format(date, "yyyy-MM-dd")

    const { data, error } = await supabase
      .from("enquiries")
      .select("session")
      .eq("event_date", formattedDate)

    if (error) {
      console.log(error)
      return
    }

    const booked = data.map(item => item.session)
    const filtered = ALL_SESSIONS.filter(
      session => !booked.includes(session)
    )

    setAvailableSessions(filtered)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    const { error } = await supabase
      .from("enquiries")
      .insert([{
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        event_date: format(formData.eventDate, "yyyy-MM-dd"),
        session: formData.session,
        guests: formData.guests,
        message: formData.message
      }])

    setLoading(false)

    if (error) {
      alert("Submission failed")
      return
    }

    redirectToWhatsApp()
  }

  const redirectToWhatsApp = () => {
    const text = `New Enquiry:
Name: ${formData.name}
Date: ${format(formData.eventDate, "yyyy-MM-dd")}
Session: ${formData.session}
Guests: ${formData.guests}`

    const url = `https://wa.me/27677295153?text=${encodeURIComponent(text)}`
    window.open(url, "_blank")
  }

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 bg-white shadow rounded">
      <h2 className="text-2xl font-bold mb-6">Event Enquiry</h2>

      <form onSubmit={handleSubmit} className="space-y-4">

        <input
          type="text"
          placeholder="Full Name"
          required
          className="w-full border p-3 rounded"
          onChange={(e)=>setFormData({...formData, name:e.target.value})}
        />

        <input
          type="email"
          placeholder="Email"
          required
          className="w-full border p-3 rounded"
          onChange={(e)=>setFormData({...formData, email:e.target.value})}
        />

        <PhoneInput
          country={'us'}
          onChange={(phone)=>setFormData({...formData, phone})}
        />

        <DatePicker
          selected={formData.eventDate}
          onChange={(date)=>setFormData({...formData, eventDate:date})}
          className="w-full border p-3 rounded"
          placeholderText="Select Event Date"
          minDate={new Date()}
        />

        <select
          required
          disabled={!availableSessions.length}
          className="w-full border p-3 rounded"
          onChange={(e)=>setFormData({...formData, session:e.target.value})}
        >
          <option value="">Select Session</option>
          {availableSessions.map(session => (
            <option key={session} value={session}>
              {session}
            </option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Number of Guests"
          required
          className="w-full border p-3 rounded"
          onChange={(e)=>setFormData({...formData, guests:e.target.value})}
        />

        <textarea
          placeholder="Message"
          className="w-full border p-3 rounded"
          onChange={(e)=>setFormData({...formData, message:e.target.value})}
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-black text-white py-3 rounded"
        >
          {loading ? "Submitting..." : "Submit Enquiry"}
        </button>

      </form>
    </div>
  )
}

export default EnquiryForm