# Feedback notes

add limitations > and validation to the message editor + card

add media classes: small, medium, tall + media orientation (does it apply to carousel images as well?)

add actions:

- browser
- location
- dial
  as suggestion attributes

Until here > OK

- Automatic video export > ok
- Flowchart: PDF export to share with clients > ok
- Color themes

# Second feeedback session notes

File manager

- Show the actual brand in the design list > brand and campaign name DONE, IF PRESENT
- Designs should have a brand field in the future > Maybe a brand ID?
- Add search DONE

Design experience

Message editor:

- User says : bot says > Right now it's pretty hard to distinguish between the two as it's only a switch. Work on a better UX for that DONE

Canvas:

- Experiment with the size of bubbles with text > so that we don't cut the text out of the messages DONE

- Studio header:
- - Make sharing more prominent DONE
- - Upon message editor expansion: studio header expanding should slide to the side DONE, ALWAYS ON THE SIDE
- - Add Feature: Clone a design. This way, we can allow versioning (design X version 2) DONE

Keyboard shortcuts

- To change side: User says / Bot says
- To change message types

Bonus:

- New Messages are always added to the center of the screen DONE

Other notes:
User persona
50% of users > they will use it every day
the remaining 50% > usage will not be a regular occurrence
login page errors should detail connection problems >
bot says > active, inactive is confusing
can we expand the message editor?

## 27 sept session

designs page > order by date > newest first DONE
folders > put designs into folders DONE
teams > same team?

carousel number > number of cards > can we expand to more cards? DONE

- add copy button to /designs
- clone to play around with a different idea
- if we are happy with it > add a button > save as template > in the template folders by itself

## JSON stuff

- RENDER ACTIONS
  - - Calendar has start time / end time that needs to be rendered. e.g createCalendarEvent
  - - in the case of action button (calendar, etc) you still need a unique id in the postback data for reporting
      --MISSING: Meta data wizard to be written on the frontend
- RENDER MEDIA SIZE > DONE
- - we need to calculate the sizes of the media (image, video, etc) in bytes
- - there is no limit but strong rec to keep it under X kb. Ref: https://developers.google.com/business-communications/rcs-business-messaging/guides/learn/best-practices
- RENDER CAROUSELS > DONE
- RENDER PARTS PROPERLY (aggregating different messages) -> DONE
- - We need to add a feature to specify variables in both responses and bit says

still missing:

- Render actions properly: 1. render the obj as found in the DB + generate unique ID 2. structure the obj from the frontend
- Video support with thumbnail
- Full validation:
  -- Infinite loops
  -- Impossible designs

url action

- "openUrl": "url":,"application":

calendar actions

-
