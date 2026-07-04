import EventCard from "@/components/EventCard"
import ExploreBtn from "@/components/ExploreBtn"
import { events } from "@/lib/constants"


const page = () => {
  return (
    <section>
      <h1 className="text-center">The hub for every dev <br/> Even you cant miss</h1>
      <p className="text-center">Hackthons meetups and Conference all at once place</p>

      <ExploreBtn />

      <div className="mt-20 space-y-7">
        <h3>Featured Events</h3>
        <ul className="events">
            {events.map((event)=>(
                <li key={event.slug}>
                    <EventCard {...event} />
                </li>
            ))}
        </ul>
      </div>
    </section>
  )
}

export default page
