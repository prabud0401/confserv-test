# Client Meeting (LeftLane/Highgate) #3

**Category:** Client Meeting (LeftLane/Highgate)  
**Source:** `LeftLane Conf Serv project (4).vtt`  
**Speakers:** Abdullah Maqsood, Ash Shaaban, Bharath Bangalore, Ileana Gaskill, Kasun Wimaladarma, Yen Lai  
**Duration:** 00:22 - 20:45  
**Segments:** 184

---

### Abdullah Maqsood [00:22]

Ash is there today as well.

### Kasun Wimaladarma [00:38]

Let's say Bharath Rani.

### Abdullah Maqsood [00:44]

Hello. Hello, Liana. Hello, Ash.

### Kasun Wimaladarma [00:47]

Hello, this. Hello, Leon.

### Ash Shaaban [00:50]

Good mornings. Hope everyone did OK in the storm.

### Kasun Wimaladarma [00:52]

Good morning.

### Ash Shaaban [01:01]

Hello.

### Bharath Bangalore [01:03]

Hi, everyone. Good morning. Happy Monday.

### Kasun Wimaladarma [01:04]

OK.

### Ash Shaaban [01:05]

Good morning.

### Ileana Gaskill [01:07]

Hello there.

### Bharath Bangalore [01:08]

Oh well. Ash, where are you based, Ash?

### Ash Shaaban [01:16]

I am based in Westchester today.

### Bharath Bangalore [01:18]

OK, so you're also snowed in.

### Ash Shaaban [01:19]

Deciding not to travel with the post the storm. How about yourself?

### Bharath Bangalore [01:23]

Yeah, yeah, I know. I'm in Pittsburgh. Yeah, we're like sort of 1012 inches of packed snow. It's been a little bit of a journey today, trying to get all that out.

### Ash Shaaban [01:33]

Yeah, sure, sure, sure. I don't know. Um, hey,

### Bharath Bangalore [01:36]

Uh.

### Ash Shaaban [01:37]

are you familiar with the the Gulf Tower in downtown?

### Bharath Bangalore [01:43]

The Westchester, you mean?

### Ash Shaaban [01:44]

The Gulf Tower in Pittsburgh in the Golden Triangle.

### Bharath Bangalore [01:46]

Oh, oh, yeah, yeah, yeah. Uh huh.

### Ash Shaaban [01:49]

So that's actually one of our project's early stages, but that's one of our conversions to residential and and hospitality.

### Bharath Bangalore [01:54]

Oh, OK. No way. Oh, OK. Oh, wow. OK, great. OK. Yeah, it's a So I guess you come to Pittsburgh much, right? It's a great city.

### Ash Shaaban [02:09]

It's a fantastic city. One of my partners is in Pittsburgh,

### Bharath Bangalore [02:11]

Mm.

### Ash Shaaban [02:14]

probably four times every one time I'm there, yeah.

### Bharath Bangalore [02:17]

Oh, OK, yeah. We're happy. It's a great city other than there's no shop today, but that's once in a while we deal with that. Excellent. OK, so I think everyone is here.

### Ash Shaaban [02:33]

Are we waiting for Yan? She's here. Do I see her?

### Bharath Bangalore [02:36]

No, she's here. I see here. Yeah, yeah. Good one.

### Yen Lai [02:38]

Good morning. Yep. Good morning.

### Ash Shaaban [02:41]

Alright, I need reading glasses. I guess I don't see your name.

### Bharath Bangalore [02:44]

OK.

### Ash Shaaban [02:44]

Sorry again.

### Yen Lai [02:46]

No problem.

### Bharath Bangalore [02:48]

Yeah, was the how's the weather for you guys? Did you guys get sleet, anything or just rain?

### Yen Lai [02:53]

No, just rain and it was just later last evening, but pretty much normal except for overcast. But the the cold weather is coming behind starting this evening, yeah.

### Bharath Bangalore [03:05]

Oh, I see. Yeah, excellent. Perfect. Let's kick this off. Abdullah, you want to bring up the and then we'll talk about the timeline and just so yeah, yeah, Ash, I missed the last call. So for conceptually I we know we looked at the the timelines and from a scope or the project. List you comfortable, right? This is from a high level and just as a reference, right, we've gone through as much detail as possible. But what we've realized for sure is as we go through the project and Ileana will sort of, you know, confirm as well, you know it's it's it's an iterative process. Because there'll be new things that come up that we'll manage for. So it'll it is. This is not set in stone of what the design is, by the way. So you know, it's it's it's a evolving process.

### Yen Lai [03:57]

Sure.

### Ash Shaaban [03:58]

Yeah, I mean I again I would, I I I want to thank Highgate for sponsoring this beta and and and running with it. And so it's it's it's their show. You know my my comments are the same, you know whatever we can get.

### Bharath Bangalore [04:12]

Mhm.

### Ash Shaaban [04:18]

System wise so that unstructured data is ingested and automatically populated into Delphi, recognizing that that event planners are

### Bharath Bangalore [04:27]

Mm-hmm.

### Ash Shaaban [04:32]

finicky. Bunch used to doing things their way and will continue to send unstructured

### Bharath Bangalore [04:39]

Mhm.

### Ash Shaaban [04:40]

information. That's our that's our ultimate goal. But again this is this is Highgate show and and their. Their project.

### Bharath Bangalore [04:51]

Perfect. And just in talking with Mike is team they want to make you know they agree you know they're they're they're they know what you know as you mentioned they are accept sort of the project but also they want to make sure that this passes and since you are the beta so to speak that from a requirements perspective you are happy.

### Ash Shaaban [05:08]

Mhm.

### Bharath Bangalore [05:11]

And not, you know, and not you're not settling for anything.

### Ash Shaaban [05:13]

OK. Well, I I I appreciate that. I appreciate that. Thank you everyone. Um.

### Bharath Bangalore [05:18]

Mm-hmm.

### Ash Shaaban [05:22]

OK, uh, let's, uh, let's take it away.

### Bharath Bangalore [05:24]

Go ahead.

### Abdullah Maqsood [05:26]

OK. Yeah. So first a few updates on what we have had in the past week. So the very first step whenever we will have a new hotel onboarded to this project, we will need to get all the details for that hotel from Delphi like. The menu items, the room setup and everything. So we have set up the back end for that the back end API and we have pulled the data for hotel bar in into our own database. We will now link it to the front end so that. Uh, that data could be displayed on the front end as well for the client to select so this.

### Ash Shaaban [06:11]

And just just to confirm, I'm sure I'm sure you would you would think about it this way, but these these details are dynamic, the menus are being updated and new services are being added,

### Abdullah Maqsood [06:24]

Yeah.

### Ash Shaaban [06:25]

so it would automatically update your database too.

### Abdullah Maqsood [06:29]

Yes, yes, we will have scheduled refreshes to pull

### Ash Shaaban [06:30]

OK.

### Abdullah Maqsood [06:34]

the data from Delphi. So yeah.

### Ash Shaaban [06:34]

Right. Great. Of course. Thank you. Continue.

### Abdullah Maqsood [06:40]

Then the second thing is for a hotel we also need to get the signed contracts and all the relevant information in the event, for example the classification, the client details and everything. So we are also working on this. The back end part is almost complete. And then we will work on the front end as well for this. So this thing is still in progress then the e-mail.

### Ash Shaaban [07:08]

Uh, Yan, how do how does the signed contract currently get into Delphi?

### Yen Lai [07:13]

So sales kind of does that end and once it's definite, it's turned over to us. So it's automatically already in the system before.

### Ash Shaaban [07:22]

So they but they manually input the contract into like Delphi Fields.

### Yen Lai [07:26]

Yeah. So they put, yeah, they, you know, obviously they have some fields that they have to fill in and then they merge a contract and then they send the contract

### Ash Shaaban [07:32]

Mhm.

### Yen Lai [07:35]

out for the client signature and then when that's saved in Delphi.

### Ash Shaaban [07:40]

OK. So to confirm, everyone is fine with that process for now, sales continues just to enter and then you're talking about importing the contract details into back into your database?

### Abdullah Maqsood [07:55]

Our port, our port, yeah.

### Ash Shaaban [07:57]

Output. OK, great. Thank you.

### Abdullah Maqsood [07:59]

Yeah. And then the process will continue from there. And then this is the e-mail trigger setup that we have on the hotel side. Like for example a new contract has just been signed and we pull it from Delphi to our portal then the salesperson need. To trigger an e-mail to the client with the link to our portal. So this button is live now. This will send the e-mail to the client and it will also keep the salesperson in CC. For this example, since we don't have a salesperson attached, it will just go to the client. And if I show you an example e-mail, they will receive this kind of an e-mail with the event date, name and a link which will redirect them to our portal and similarly if the process is in between and the. Due date is near, then the salesperson has the option to send a reminder e-mail as well with a personalized note. So if they send this e-mail, the client will receive this kind of an e-mail with the message in it. And then again the link to the portal.

### Yen Lai [09:20]

The other system.

### Abdullah Maqsood [09:20]

So this this thing has also been set up and is also working.

### Bharath Bangalore [09:29]

And what we need to do again I guess is just fine tune to make sure for the

### Abdullah Maqsood [09:30]

So.

### Bharath Bangalore [09:33]

messaging and the how you how what information goes here you we need to just

### Abdullah Maqsood [09:34]

Um. Yeah.

### Bharath Bangalore [09:37]

to get the branding and all that ready for you.

### Abdullah Maqsood [09:40]

Yeah, and we will also have the option on the portal for each hotel to customize their message, whatever they want to be sent in the e-mail. By default.

### Yen Lai [09:50]

OK, perfect. My my own input on this is when the contract goes definite, we haven't assigned a convention service manager yet. So I do that and so once I assign it then we can push out that. Intro introduction link, correct. It doesn't have to be done by the salesperson, but it's actually done by the events person.

### Bharath Bangalore [10:15]

Correct, correct. Yes. It's not the salesperson pushing this,

### Abdullah Maqsood [10:17]

Yeah.

### Bharath Bangalore [10:18]

yes.

### Abdullah Maqsood [10:19]

Yeah.

### Yen Lai [10:20]

OK.

### Abdullah Maqsood [10:23]

OK. Yeah. So that's mostly from the update side. Then we had a few questions. So first question is related to the onboarding. I just wanted to understand the structure of the team that you guys have like we are doing the sales project. There is a hierarchy there that there is a director, then the salesperson. So whenever a new hotel will be onboarded to this project, they will need to fill out some details. So what are the essential details that we should get from the hotel at the time of onboarding?

### Yen Lai [11:06]

So are you asking of the structure of the flow of how the contract goes from sales to events and the?

### Abdullah Maqsood [11:14]

No, I'm just asking like this concept project that we are doing on our portal, every hotel will need to be onboarded 1 by 1 right for this for for them to use this project. So we will need some kind of an onboarding flow where the hotel will.

### Yen Lai [11:30]

Right.

### Abdullah Maqsood [11:34]

Enter their name, select select the name from the list of hotels, enter few information like STR code and other stuff and then maybe enter some important information like who will be the director, who will be the like salesperson who will be handling. The things.

### Bharath Bangalore [11:53]

Actually Abdullah, this is something we'll work with Ileana on this one, so it's not for yen to answer.

### Abdullah Maqsood [12:00]

Uh, OK.

### Bharath Bangalore [12:00]

We'll work with our onboarding on that.

### Abdullah Maqsood [12:03]

OK, got it. Yeah. And then the second question is, I remember you guys mentioned that there are a few hotels who don't have everything updated on Delphi, like the menu and other stuff. So will we need this functionality for them to upload a manual PDF for the menu that they have?

### Yen Lai [12:30]

Yes. So when we get our menus completed and

### Bharath Bangalore [12:31]

So.

### Yen Lai [12:33]

they're ready, typically we have to manually create items. So are we saying that this might be an option for us to just upload the PDF and then Delphi creates these items?

### Abdullah Maqsood [12:47]

Uh.

### Bharath Bangalore [12:47]

Well, actually this is no, it's a different question. Sorry.

### Yen Lai [12:47]

I guess.

### Bharath Bangalore [12:51]

So the I think if I understood correctly this was this was it was and or I think where do we want, I don't know what the Highgate standard is. I guess Ileana maybe you can help us is is the idea that all.

### Ileana Gaskill [13:03]

Yeah, it was. It definitely was an and or. So if they, you know, just have like a continental breakfast and they use the dropdown for what our menus are, they can use that. But then if they already have their menu selections like on a PDF because they're a little bit more experienced, they can have that option. Of uploading, you know, maybe what they did at a previous hotel or whatever so that we can figure, you know, figure out what matches to our menus.

### Bharath Bangalore [13:31]

You mean this is so this option is from you want to give this option to the customer, right? Not but the standard is from the hotel

### Ileana Gaskill [13:38]

So.

### Bharath Bangalore [13:39]

side they they're supposed to have the menu in Delphi or no?

### Ileana Gaskill [13:43]

O The menus, yes, are already in Delphi, so you should be able to pull from Delphi all the items and menus that are there.

### Bharath Bangalore [13:52]

Oh, OK, so then this is so this option we only

### Abdullah Maqsood [13:53]

OK.

### Bharath Bangalore [13:54]

need for the customer to give us, I know what they've done in the past, right? As a suggestion, not this is not to hotels.

### Ileana Gaskill [13:59]

Right, you still can have in the portal a PDF version of our menus so they could just look at it. But then when they're selecting their menus, I had hoped that there was a drop down like when they click breakfast that it shows the breakfast options and then lunch and then they can just click it.

### Bharath Bangalore [14:13]

Correct.

### Abdullah Maqsood [14:13]

Yes, Yep.

### Ileana Gaskill [14:18]

So it goes into the the draft BO.

### Bharath Bangalore [14:23]

Excellent. OK. So just to confirm that I think whether I

### Abdullah Maqsood [14:23]

Yes.

### Bharath Bangalore [14:26]

think what we want to make sure is every hotel, the Highgate side, the hotels we should have their menu in Delphi. So we'll pull that data from Delphi then they have the option to pin or choose

### Ileana Gaskill [14:37]

Yeah.

### Bharath Bangalore [14:38]

with a drop down. This PDFs option is just more from a view perspective, right? The hotels can upload a PDF version of their menu and the customer can just see it in a pretty format. Is that right?

### Yen Lai [14:53]

Can it be?

### Bharath Bangalore [14:56]

This is not. This is not to replace what is going to

### Ileana Gaskill [14:57]

Yeah.

### Bharath Bangalore [15:00]

come from Delphi.

### Ileana Gaskill [15:01]

Right. It's just another because some, you know when I was in convention

### Yen Lai [15:02]

Correct.

### Ileana Gaskill [15:06]

services sometimes the customer. Wouldn't want to like, you know, click like or tell you, oh, I want Continental. They're just like, oh, I already have what we want in APDF or another document, like a Word document, and they're just going to send you. These are our menu choices. yen, do you get that as well?

### Bharath Bangalore [15:26]

OK. So this you're saying, I'm sorry, OK, so that's a different, OK, different.

### Yen Lai [15:27]

Yeah.

### Bharath Bangalore [15:31]

We're talking different things then. OK, perfect. So Abdullah,

### Ileana Gaskill [15:33]

Yeah.

### Abdullah Maqsood [15:34]

Yeah.

### Bharath Bangalore [15:34]

let me just clarify then. So from the hotel side, all the information will be in Delphi, right? We'll pull that.

### Abdullah Maqsood [15:40]

I'm fine.

### Bharath Bangalore [15:40]

We have the schedule pool. The PDS option is just more from a visual

### Abdullah Maqsood [15:42]

Mm-hmm.

### Bharath Bangalore [15:44]

perspective. They may want a pretty. Format in Canva, whatever format they choose, there'll be as an option to upload and save it for them to view. The second request now that I Leon, if I heard you correctly,

### Abdullah Maqsood [15:53]

Mhm.

### Bharath Bangalore [15:56]

is you want another option for an input from the customer side apart from the initial B details that they send on the meeting. On the menu side you want them to also upload a PDF and we **** that PDF and then choose the make the selections. Did I hear that right?

### Abdullah Maqsood [16:16]

Yeah.

### Bharath Bangalore [16:19]

Yeah, that makes sense. Oyuthi, is that a practice that you guys have as

### Ileana Gaskill [16:20]

Yes. But yeah, do you get, do you get that as well?

### Bharath Bangalore [16:23]

well?

### Ileana Gaskill [16:25]

Like sometimes people just sending a document with their menu items.

### Yen Lai [16:32]

Menu items selected from our menus. Now some will request for customization, but I want to kind of limit that as much as possible and have them lean more into our menus that are existing so they can upload here, but it just allows us as a. Suggestion of what they're looking for, not necessarily making those selections that they're sending to us.

### Bharath Bangalore [16:59]

OK, makes sense because also you know, because depending on how the customer marks that menu, right, if say they download a PDF and makes a mark on it, it's going to be very hard to keep track of, you know what they meant by it, right in the with their notes.

### Ileana Gaskill [17:13]

Yeah.

### Bharath Bangalore [17:13]

So we can have a process to just upload what they have sent. For review and then we have a process then to somebody internally will go in and actually make the selections if they if they choose to see.

### Ileana Gaskill [17:25]

OK.

### Bharath Bangalore [17:26]

Will that work?

### Ileana Gaskill [17:27]

Yeah.

### Bharath Bangalore [17:28]

yen, that makes sense, right?

### Yen Lai [17:30]

Yeah, yeah.

### Bharath Bangalore [17:32]

So Abdullah, we just need an option where people can upload a menu, but the choice will still come from the dropdown that's coming through the Delphi.

### Abdullah Maqsood [17:40]

Mm-hmm. Gotcha.

### Yen Lai [17:42]

Correct.

### Abdullah Maqsood [17:47]

And then the third thing is related to access management on the portal, but I believe we will better know about this once we sort out the onboarding thing and understand the hierarchy within the team. Yeah.

### Bharath Bangalore [18:07]

And when you bring up the timeline as well, then the the Gantt chart.

### Abdullah Maqsood [18:11]

I have it in the excellent form here.

### Bharath Bangalore [18:16]

Mhm.

### Abdullah Maqsood [18:18]

Yeah, so I have divided.

### Bharath Bangalore [18:18]

So we'll send this out to everyone and put it in a Gantt chart as well. So give you an idea roughly the the the the timeline and what aspects and as we do each week we can actually then has Ileana and Ian have access to the site. Hello.

### Abdullah Maqsood [18:38]

Uh, the portal.

### Bharath Bangalore [18:40]

Yeah.

### Abdullah Maqsood [18:40]

No, not yet.

### Bharath Bangalore [18:42]

So to the dev, we should actually. So then ladies, we can just also play with it, right? Just go in, navigate, just get a sense, right, how you see fit and then your feedback. We can take those feedback in as well.

### Yen Lai [18:54]

Yeah. And when is that going to be provided to

### Abdullah Maqsood [18:56]

Mm.

### Yen Lai [18:58]

us?

### Bharath Bangalore [18:58]

This week we'll send it out.

### Yen Lai [19:00]

Okay, great. Thank you.

### Bharath Bangalore [19:01]

And then you can see as it's being built, you can then test out the different components and then give us your feedback. OK. Then we'll send out the the middle flow update again and then this Gantt chart and then we get you the access today to the portal this week and then you can start playing with it.

### Yen Lai [19:29]

That sounds great. Do you need me to send over kind of the? The information for when they click on the link kind of the intro or is that just going to be kind of manual per property?

### Bharath Bangalore [19:42]

Oh yes, yes, correct. No, no. So we'll need to think through the the format or the sort of the branding that you want. So if you already have an e-mail with some pictures or images that you are sending to our customers. Do you want to send it our way and then we can use that as a template for you?

### Yen Lai [20:02]

Yeah, I think that's fine. Uh.

### Bharath Bangalore [20:04]

Right. And then if you want to enhance it, we can enhance it then.

### Yen Lai [20:07]

OK.

### Bharath Bangalore [20:12]

Okay. Excellent. Anything else, anyone?

### Ileana Gaskill [20:21]

No, I'm good. Thank you for the updated timeline. Just I know it's loose, but it's just I need to see like kind of like where we are on the schedule.

### Bharath Bangalore [20:31]

We'll put it in the Gantt chart and get it out to you guys.

### Ileana Gaskill [20:35]

Thank you.

### Bharath Bangalore [20:37]

Excellent. Thank you everyone and wish you all a great day. Stay warm.

### Ileana Gaskill [20:42]

Thank you. You too have a great week, everyone.

### Yen Lai [20:42]

Alright, thank you.

### Bharath Bangalore [20:44]

Thank you. Bye.
