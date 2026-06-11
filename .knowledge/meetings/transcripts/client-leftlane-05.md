# Client Meeting (LeftLane/Highgate) #5

**Category:** Client Meeting (LeftLane/Highgate)  
**Source:** `LeftLane Conf Serv project.vtt`  
**Speakers:** Abdullah Maqsood, Ash Shaaban, Barath R. Bangalore, Fouzaan Mohammed Hussain, Ileana Gaskill  
**Duration:** 00:09 - 38:10  
**Segments:** 327

---

### Barath R. Bangalore [00:09]

Hi, Lena.

### Ileana Gaskill [00:12]

Hello there, how are you?

### Barath R. Bangalore [00:15]

Very well. Long time, no talk. How you been?

### Ileana Gaskill [00:16]

I know been a little slammed.

### Barath R. Bangalore [00:21]

I can imagine.

### Ileana Gaskill [00:23]

Did you see my e-mail about the sandbox? Do you guys still need that?

### Barath R. Bangalore [00:25]

Um. Yes, we do. Actually, one thing you realize is what's name Abdullah gonna send you a note. We might we we've been testing it using the front end, but I think we need that. You know what you help set up the the API access. We need that done as well.

### Ileana Gaskill [00:43]

Mhm. OK. Are you gonna send over instructions for

### Barath R. Bangalore [00:47]

After this person.

### Ileana Gaskill [00:49]

that?

### Barath R. Bangalore [00:50]

Yeah, Abdul is gonna do. Hi, Ash. Good morning.

### Ileana Gaskill [00:51]

OK.

### Barath R. Bangalore [00:54]

Actually unmute by the way.

### Ash Shaaban [00:58]

Good morning.

### Barath R. Bangalore [01:00]

And actually, I apologize. I completely lost track to send you a note. I don't have Drew's e-mail. I didn't.

### Ash Shaaban [01:05]

I just, I just forwarded it to him and yeah.

### Barath R. Bangalore [01:07]

OK. If you don't want putting in the chat his e-mail, I'll I'll basically reset the whole link and put them on as well.

### Ash Shaaban [01:14]

Shot.

### Barath R. Bangalore [01:19]

I do the other day and I was like, okay, I want to send you a note to get the email and then just...

### Ash Shaaban [01:23]

No problem.

### Barath R. Bangalore [01:23]

I just lost track of it.

### Ash Shaaban [01:26]

Say, "Drive, der, der."

### Barath R. Bangalore [01:29]

And I'm going to reset the whole invite, so I'll delete this current sequence and send a new one for starting next week.

### Ash Shaaban [01:36]

Sounds good.

### Barath R. Bangalore [01:37]

I do know as well.

### Ash Shaaban [01:39]

All right, in the chat.

### Barath R. Bangalore [01:41]

Thank you, perfect. Oh, that's a good way to have an email address, Dave Bennardo. It's a direct call to action.

### Ash Shaaban [01:51]

Yeah.

### Barath R. Bangalore [01:55]

Good idea. We didn't get a chance to connect with Ileana and Yen last week, so I thought it was today we'll just get them up to speed on the days and then

### Ash Shaaban [02:04]

Okay.

### Barath R. Bangalore [02:05]

we've been working on the back end just to sort of re-factor a few things so we can start running a little bit faster from the emails, getting access to Delphi. We have the process now.

### Ash Shaaban [02:15]

Okay.

### Barath R. Bangalore [02:16]

So, I'll walk through that; I'll wait till the end.

### Ash Shaaban [02:18]

Right. What was the was the folders that we sent over? Was that useful for the OK? So,

### Barath R. Bangalore [02:24]

Yep, the testing. Yep, perfect.

### Ash Shaaban [02:26]

how's the testing been in terms of the LLM mapping the unstructured to the

### Barath R. Bangalore [02:29]

But.

### Ash Shaaban [02:33]

structured?

### Barath R. Bangalore [02:35]

Uh, we we have just we have setting the framework up, so by next week I'll give you a complete analysis of each of these, where the gaps are, and the idea is basically... On your screen, if you're looking at it on your right, you'll see the actual invoice or the, sorry, the PDF and the email in side by side. And on the left,

### Ash Shaaban [02:53]

Hmm.

### Barath R. Bangalore [02:54]

you'll see the extracted data information. And we have a little agent also on the bottom that says if it doesn't extract correctly, you can say, hey, I saw that,

### Ash Shaaban [03:02]

Mm.

### Barath R. Bangalore [03:03]

again, I'm making it up, the names did not come across correctly. Can you correct it? So we'll do two things from that. It'll extract the name, put it to the left correctly now, based on where you pointed it. And second, for the next time, it's going to start building a history of saying, here are all the requests we've added to the LLMs to fix, keep track of it. That's learning correctly.

### Ash Shaaban [03:21]

To learn, yeah, okay.

### Barath R. Bangalore [03:24]

So we're in the framework to build that out. That's why it's been a little bit of a... We have, we don't have much to show on that today.

### Ash Shaaban [03:31]

Okay, sounds good.

### Barath R. Bangalore [03:38]

And Yen did not, she said.

### Ash Shaaban [03:41]

Yeah, she may not make it. She is moving back to Nashville. So I think part of the reason I'm having Dhruv join is so they have some continuity.

### Barath R. Bangalore [04:00]

Oh, I see. Okay. Okay. Ohh. Okay. We'll get through a minute, and...

### Ash Shaaban [04:15]

Actually, don't let if he if he's able to make it

### Barath R. Bangalore [04:18]

Okay.

### Ash Shaaban [04:18]

great now, but let's just get let's get started.

### Barath R. Bangalore [04:21]

OK, so go ahead, Fouzaan. We had spent this week basically on the back,

### Fouzaan Mohammed Hussain [04:28]

Should I get?

### Barath R. Bangalore [04:30]

a lot of the sort of the infrastructure work, Ashley. From a front end, we don't have a lot to show. An idea was basically to get some

### Ash Shaaban [04:34]

Okay.

### Barath R. Bangalore [04:37]

feedback also from Yen. But if Dhruv is the person, then maybe we'll have to have a detailed discussion on Dhruv as well on sort of things. So go ahead, Fouzaan. Let's talk through some of the small

### Ash Shaaban [04:44]

Okay.

### Barath R. Bangalore [04:46]

changes we've done.

### Fouzaan Mohammed Hussain [04:47]

All of it.

### Barath R. Bangalore [04:50]

We've connected Delphi now, so the one other thing we were thinking about initially from a mirrored flow, Ash, initially was, and Ileana, tell me I need your help on this one. The idea was, initially we thought in the portal, any changes like the various back and forth changes that the customer and then the hotel has. The idea was to keep it all in the portal and then push the final to Delphi. The more I thought about it, since we in the end I had mentioned there's a lot of pop-up as well. I believe, yeah, we can have a version controls or draft in Delphi, correct? Ileana.

### Ileana Gaskill [05:28]

Well, there look for the BOs, there are like when you make changes to the BO, it will say revised or pop up. We have those those options, yes.

### Barath R. Bangalore [05:36]

Okay. Option. So, from a logic perspective, should we does it make sense to make sure that once we have a draft of the information from the customer after the either the they key it in or they, you know, it's extracted from the different documents they give us, should we push that as a draft BEO in Delphi?

### Ileana Gaskill [06:00]

Is there still the opportunity for the CS person or catering person to view it before and accept it to go over to Delphi first?

### Barath R. Bangalore [06:11]

Yes, we can do that. Yeah, we can have a process where they can accept it and push it in, but then after that, any further, any multiple changes, we can have it as a versioning control or push it back to the draft BAO, because I was thinking, you know, then we can have that now that, by the way, you know, the APIs we worked with, what do you call them? the Delphi, the Delphi team, John and company. So we have 100% of the APIs are going to be able to pull all the information.

### Ileana Gaskill [06:41]

Yeah, I mean, when I was a CS person, I didn't like to have multiple drafts. I like to see what the customer sends, have a conversation with the customer, go over that, make sure we are in understanding, and then have them make any additional changes and then send that over because I don't want to. keep sending multiple versions and updates to our food and beverage team because they sometimes can get annoyed by that. So.

### Barath R. Bangalore [07:08]

No, no, the idea is not to send it to them though,

### Ileana Gaskill [07:11]

Okay.

### Barath R. Bangalore [07:11]

at least a place as a placeholder in the in a wiki. So, because you know, I mean, you may have asynchronous conversations.

### Ileana Gaskill [07:19]

Yeah, because once, so every time you send it to Delphi, Delphi is going to see that as another version. So I would rather go to the portal, make any changes, and then the CS person or catering manager, then, you know, determine when that final banquet, or excuse me, BEO. is submitted to Delphi. So it's like that's the first version, then the next version is truly a revised. Like we're not sending every single change as an update to Delphi.

### Barath R. Bangalore [07:51]

Okay, so there's no sort of draft. The reason I was thinking about this as well is... Because also, you know, there's pop-ups, et cetera, that happened that Yen had mentioned. I didn't want two sources of the truth. But they want to see all the B.O. 's outstanding, you know, you know,

### Ileana Gaskill [08:08]

Huh.

### Barath R. Bangalore [08:09]

then half, you know, or I'm just making it up, you know, some will be in the portal and some will be in Delphi.

### Ileana Gaskill [08:13]

Right. But when we originally spoke with Yen, Yen and I were in agreement that anything that's a pop-up or last minute changes, we're going to go directly to the CS

### Barath R. Bangalore [08:26]

Correct.

### Ileana Gaskill [08:26]

person or catering person and not necessarily using the portal because we just have to get those changes over. discuss those and that might mean additional revenues that the customer needs to incur because it's last minute, things like that. So. When it came to pop-ups, that was really something that was going to be handled by the CS team or catering person.

### Barath R. Bangalore [08:51]

Correct.

### Ileana Gaskill [08:53]

I don't want to move away from the original scope of work that we discussed

### Barath R. Bangalore [09:00]

No, no, I'm not asking, so let me hear me out of this, so...

### Ileana Gaskill [09:00]

and make, okay.

### Barath R. Bangalore [09:05]

Pop-ups are going to do in Delphi. We know that, right?

### Ileana Gaskill [09:09]

Mhm.

### Barath R. Bangalore [09:10]

Now, the longer ones are going to stay in the portal. So at any given time, you'll have to look at two sources to understand what is my total list of BEOs.

### Ileana Gaskill [09:23]

Okay, I'm not understanding the question.

### Barath R. Bangalore [09:27]

OK, so. At any game time, so Ash calls and say, hey, what, how many BOs do you have? Or, you know, Drew calls and how many BOs we have for

### Ileana Gaskill [09:36]

It.

### Barath R. Bangalore [09:37]

next week. The pop-ups that for next week will be in Delphi because like we agreed upon,

### Ileana Gaskill [09:39]

We.

### Barath R. Bangalore [09:42]

the conference service team will actually put the pop-up for, I think within one week and less we said we'll do it in Delphi directly, correct?

### Ileana Gaskill [09:50]

Well, I mean, eventually everything should just be in Delphi. When they're doing this process, it's just to manage the event. And as soon as they get their details in, it should immediately be, you know, clicked by the CS person and put in Delphi as the BEO. I mean, the...

### Barath R. Bangalore [10:10]

100%, but you see there's a...

### Ileana Gaskill [10:11]

Delphi should be the final for everything, whether it's pop-up or... In the portal.

### Barath R. Bangalore [10:18]

Correct, Ileana, I agree on that, but all I'm saying is there's a gap, right? There'll be there'll be a timing gap for that.

### Ileana Gaskill [10:25]

Mhm.

### Barath R. Bangalore [10:26]

That's what I'm trying to see if it should be, do we care about that timing gap? Because at any given time, there'll be some sitting the portal not ready yet.

### Ileana Gaskill [10:35]

I mean, I don't think that's something that's of importance. It's just how, you know, because everything, you can't really put a time on how events are done because the customer may not be willing to work on it or it's a pop-up or, you know, they're changing things. So. I mean, maybe I'm not understanding your question, but there's going to be a disparity between Delphi and the portal based on what the customer's needs are.

### Barath R. Bangalore [11:05]

Correct, and that to avoid that, do we may do we can we write back as a draft to Delphi all the time immediately, so you have one source of the truth?

### Ileana Gaskill [11:18]

So if there's a pop-up, you want that to come back to the portal.

### Barath R. Bangalore [11:22]

No, ignore the pop-up. I'm talking about the ones we're going to

### Ileana Gaskill [11:25]

Yeah.

### Barath R. Bangalore [11:26]

go run through the portal.

### Ileana Gaskill [11:28]

Mhm.

### Barath R. Bangalore [11:29]

Because of the timing difference, should that go immediately to Delphi so at any given time, Delphi has 100% of the information? And there's no timing gaps. But portal has some additional information, like you said earlier, right? We have, we don't want to go, we don't want to push everything to the Delphi until it's final. So those versionings will be in the portal, but not in Delphi. Is that going to be an issue?

### Ileana Gaskill [11:54]

Right. No, that's how we originally discussed it. That's what Yen and I were saying, that we wanted everything to go into the portal and then for the CS or catering person to accept those changes and then send it over to Delphi. So it's a, you know, it's just one clean. Send over.

### Ash Shaaban [12:19]

So, uh...

### Ileana Gaskill [12:19]

once they approve everything.

### Barath R. Bangalore [12:19]

Hmm.

### Ash Shaaban [12:21]

So, I, I, so once they approve, let's say they they approve. There's daily conversations, um, and there's daily updates. once that gets approved in the portal. I think the question is, once it gets approved, does it automatically go to Delphi as a draft version or does is there a separate you wait to compile enough changes and then you send it to Delphi? Is that is that your question?

### Barath R. Bangalore [12:53]

Exactly, yes.

### Ileana Gaskill [12:55]

No, I mean, we're going to, once it's too, you know, sufficient for the CS or catering person, they're going to put that BEO in. They're going to, what Yen and I discussed is there is going to be a particular date that they will allow changes to still take place in the portal and we'll update that and make that a revised BO, but then there was that date that Yen said that she wanted it turned off so that any changes could no longer be made in the portal and that they needed to be made directly with the on property team.

### Ash Shaaban [13:25]

Mhm.

### Barath R. Bangalore [13:32]

It was one week out, I believe we have that time right now, so.

### Ileana Gaskill [13:33]

Yeah, yeah, it's just dependent on, you know, some hotels,

### Barath R. Bangalore [13:34]

..

### Ileana Gaskill [13:37]

because I'm also thinking about Highgate, some hotels will not want one week, you know, maybe they'll want 72 days or whatever, depending on how their business is run. But we want to cut the customer off at a certain time because one, we have to see if a customer is putting in that they need, you know, white asparagus and that's not in season, we need to be able to. have that direct conversation with the customer immediately and say, okay, well, that's not in season or if we have to get it, there's an upcharge. or if they're wanting extra things that they forgot about, we need to be able to just not do the portal and talk to them directly just because of time. So there will be a disparity with what is in the portal versus Delphi after when things change.

### Ash Shaaban [14:31]

Yeah, no, I agreed. I think I'm still... Hearing 2 things, and I don't have it, and I don't have a view, so...

### Barath R. Bangalore [14:40]

No, so here's the, I'll give you my opinion though, being on the F&amp;B side, right? Ileana, because I used to be in F&amp; B in my career.

### Ileana Gaskill [14:48]

Yeah, and I used to be in CS and so, you know, we don't want.

### Barath R. Bangalore [14:50]

So that's why I say, here's where I'm coming from. So from the F&amp;B team, when they have their BO meetings on a regular basis, they want to know, they don't need to know white aspergers versus green aspergers, but they need to plan and say, I'm going to have 10 events coming up in the next X period.

### Ileana Gaskill [15:06]

Well, that's already going to be in Delphi when they sign the contract. All of those events, in order for the portal to work, and in order for you to have a contract, you have to put all of that in managed events anyway. You have to put that there's a meeting, a lunch. It's just not detailed with what they're eating or how many tables or the setup. But all of that's going to be there already for the food and beverage team to know way in advance.

### Ash Shaaban [15:33]

That makes sense. That makes sense. Again, the approvals,

### Ileana Gaskill [15:33]

So.

### Ash Shaaban [15:37]

and I guess this goes for both of you, because you raise a good point about the whatever white asparagus. Is it is it line level approval or is it this is what the LLM concocted as a structured output and you approve everything?

### Barath R. Bangalore [15:57]

Yeah, so that menu part actually will have the, every hotel's menu will be online here, because I believe it's in Delphi. So we'll get the menu details.

### Ash Shaaban [16:06]

No, no, but like line, I mean like line level, like, you know,

### Barath R. Bangalore [16:09]

Yes.

### Ash Shaaban [16:10]

I want conversation, okay, approve, but or it's approve all or something like

### Barath R. Bangalore [16:13]

Correct.

### Ash Shaaban [16:16]

that, you can do.

### Barath R. Bangalore [16:19]

The idea is to have that line level data similar to how it's in Delphi, you have a line level data, yes.

### Ash Shaaban [16:23]

Ohh. Okay, so.

### Ileana Gaskill [16:26]

And then there'll be an opportunity for them, like to just put miscellaneous, like type in, like if they send their PDF over and it's

### Ash Shaaban [16:35]

Mhm.

### Ileana Gaskill [16:35]

not matching our menu items, that's when the CS person is going to have to, you know, say, okay, well, they want something that's a little bit. Different and customized, and are we able to do that? Sorry,

### Ash Shaaban [16:48]

Yeah.

### Ileana Gaskill [16:50]

I have a really bad sore throat, so... Um... That's why they need to approve it. But as far as food and beverage team knowing what's going to happen with events, they're already going to know that. because that is in the contract and that is in Delphi.

### Ash Shaaban [17:07]

Mhm. Mhm.

### Ileana Gaskill [17:10]

The final BEO is just what exactly are they having in the meeting? Do they put pens? Do they put pencils? Do they need an LCD? Do they need pasta?

### Ash Shaaban [17:19]

Mm.

### Ileana Gaskill [17:21]

It's just the final detailing of it is the reasoning behind this. And so there is going to be It's not always going to match apples to apples with the portal and Delphi because

### Ash Shaaban [17:34]

Mhm.

### Ileana Gaskill [17:35]

one week out, we're no longer accepting changes from the customer from the portal. The customer does need to reach out if they're asking for, you know, 10 more microphones. We need to know that because we might have to outsource that from a different company. So that's why.

### Ash Shaaban [17:54]

So, that that makes that makes perfect sense. So, again, just trying to track the flow, so so that the client can engage with the portal inside of seven days, fine. Can the CS person? Take. that information flow that's going directly to them and still send it to the portal and say, okay, transcribe this and structure it and get it ready for approval.

### Barath R. Bangalore [18:22]

Yes, we can do it. Yes.

### Ileana Gaskill [18:22]

I believe so, yes. I believe we talked about that,

### Ash Shaaban [18:24]

OK.

### Ileana Gaskill [18:25]

just so that it's there.

### Ash Shaaban [18:26]

Okay, perfect. So, so, so in, so in that example,

### Ileana Gaskill [18:28]

Yeah.

### Ash Shaaban [18:30]

it still just comes back down to. How, in your mind, and I, again, I don't have a view, but in your mind, how many times is someone pressing a button in the portal for it to go to Delphi?

### Ileana Gaskill [18:47]

Well. It's probably going to be a few times because, yeah, I mean,

### Ash Shaaban [18:52]

Okay.

### Ileana Gaskill [18:53]

in a perfect society, we'd like it one, but customers always going to, you know,

### Ash Shaaban [18:56]

Right, right.

### Ileana Gaskill [18:59]

add, you know, add people, remove people.

### Ash Shaaban [19:01]

Mhm.

### Ileana Gaskill [19:03]

you know, add an additional coffee break because they forgot about it, things like that.

### Ash Shaaban [19:05]

Perfect. Perfect, so, so, so in that instance, let's say there's they come up with something. You know, a new request every day, right? Is every day those changes once kind of approved that that that is being transcribed and and structured correctly. Going into Delphi, or do you wait a few days till you get? Enough of these changes on it. Go ahead.

### Ileana Gaskill [19:34]

Yeah, I would think that you would wait until you're really working, you know, you go back to the customer and say, okay, I've seen all these changes and now I'm going to be distributed. Like when you know you need to distribute the BEO,

### Ash Shaaban [19:46]

Ah.

### Ileana Gaskill [19:48]

maybe you're doing that one week out to make sure that everybody has what they need. that's when you want to, you know, push that over or maybe 2 weeks out and then you just send like revised changes. It's just,

### Ash Shaaban [20:00]

OK. I.

### Ileana Gaskill [20:03]

it's each hotel manages their BEO meetings and distribution of BEOs differently. So it's kind of.

### Ash Shaaban [20:11]

Up to the hotel, so it's okay, how often they would update the the the B.

### Ileana Gaskill [20:13]

Exactly.

### Ash Shaaban [20:17]

O. So, but your point is the client is not getting a B.O. every day, an updated B.O. right? It's just for it, it's internally for the hotel how often they...

### Ileana Gaskill [20:30]

Exactly.

### Ash Shaaban [20:31]

Oh, OK, so...

### Ileana Gaskill [20:32]

But I believe in the portal, the customer, when they add things over, they'll see a draft of the BEO, but it's not approved yet until the CS

### Ash Shaaban [20:39]

Mmh.

### Ileana Gaskill [20:42]

person approves it. Like they'll get a draft of what they put in. Wasn't that correct, Barath? Yeah, so they'll get a draft.

### Ash Shaaban [20:47]

Ohh.

### Barath R. Bangalore [20:48]

Correct, yeah, yeah, yeah, absolutely.

### Ileana Gaskill [20:51]

But it, we, Yen and I said we wanted some verbiage saying that until the hotel approves it, you know, there can be changes to that.

### Ash Shaaban [21:00]

Mhm. Sure. Okay. So, so I...

### Barath R. Bangalore [21:04]

So just last thing on this, that's clear actually, that's not a problem. So we can do, you know, Ash to your point or Ileana, we can do it 10 times a day, you know, one times a week, once a week, up to us, right? We can push it into Delphi, that's not a problem.

### Ileana Gaskill [21:16]

Okay.

### Barath R. Bangalore [21:17]

Because the API connection is there now, so it's going to be instantaneous in essence. But the question I want to make sure, this is maybe a different way to say is. If we have say it's. a week out, seven days is the limit, right? So in the 8th day, right, let's use the 8th day as an example. There could be a discrepancy between the count of videos in. Delphi, there may be 10 + 2 more in the portal that has not gone over and created a draft yet based on the cutoff date. Is that fine that you'll have a discrepancy of basically instead of 12 in Delphi, we have two sitting in the portal not yet pushed over as a draft, and then 10? in Delphi already set for that eighth day forward.

### Ileana Gaskill [22:06]

I think that's fine as long as, like, before the event takes place, it's matching, wouldn't you say?

### Barath R. Bangalore [22:15]

But that's what I'm very confused, right? That making sense. Do we want... it to already be in Delphi, so this way people have the choice of going either there or here. Or? To see, from a from a visual perspective, the count, right? The details is different, right? The details we can have, not a problem,

### Ileana Gaskill [22:35]

I don't think the count necessarily matters because what if, you know,

### Barath R. Bangalore [22:35]

right? I get that.

### Ileana Gaskill [22:39]

because also what if something gets submitted from the customer and the CS person doesn't approve it and doesn't want to send it over because they said, no, you can't have that or we don't have that availability for that particular item.

### Barath R. Bangalore [22:55]

Oh, no, no, so that...

### Ileana Gaskill [22:57]

Is it just the entire BO or?

### Barath R. Bangalore [23:03]

The approval process will always, so nothing will go to identify without the sales conference service person approving. OK, that that is a framework,

### Ileana Gaskill [23:10]

Mhm.

### Barath R. Bangalore [23:10]

that's that's the like you know, we'll set in stone. But once they have approved the first draft. For the 8th there, should those two as an example be in Delphi or not?

### Ileana Gaskill [23:23]

If they've approved it, yes.

### Barath R. Bangalore [23:29]

Yeah, okay, so that's what, yeah, so if they have approved it, then... after the first version, then it can be pushed to that file, right?

### Ileana Gaskill [23:37]

Yes.

### Barath R. Bangalore [23:38]

And it and it go and it can be in Delphi, does it have a draft option or does it have a version option? How does it? I'm not familiar with it.

### Ileana Gaskill [23:43]

So the first one is just like it just has the BEO number and then when there's changes made it will say revised.

### Barath R. Bangalore [23:53]

And does Debbie?

### Ileana Gaskill [23:53]

There's options to do and then there's an option for a pop-up. Like if there's a pop-up meeting. But each one will be time stamped with the revision.

### Barath R. Bangalore [24:06]

Oh, like version 2 date, so you know Monday, Tuesday, whatever the date is, right?

### Ileana Gaskill [24:09]

Yeah, it doesn't say version 2 or anything like that. It just says revised and it has the date and time. So that if someone's looking at it, if they see the same, you know, they're going to go with the most current date and time.

### Barath R. Bangalore [24:26]

Mhm. Okay, yeah, that's clear. So in that case, yeah, so we can that's we can do that. So then at least. We know that draw.

### Ileana Gaskill [24:36]

So you definitely want to play around with that scenario, like in the sandbox and create a revision and then see how it comes over. Because I do believe I might be able on the back end to be able to create additional BEO stamps. I have to find out. I can ask. I have a training. next week with Amadeus and I can ask them if I can create additional ones if we want to do, you know, revision one or revision 2. I'll have to find out about that.

### Barath R. Bangalore [25:09]

Or identity, like the page number revision three or five or something, right? So that then...

### Ileana Gaskill [25:13]

Yeah, just to emphasize it a little bit more than just the time stamp.

### Barath R. Bangalore [25:17]

Yeah. Okay, so that's what I want to make sure

### Ileana Gaskill [25:20]

Or version one or like, I'm just trying to,

### Barath R. Bangalore [25:20]

because then...

### Ileana Gaskill [25:23]

I'll have to ask them if that's. an Amadeus thing that they standardize that or if I can customize that on our end.

### Barath R. Bangalore [25:32]

Okay, all right, you let us know. So then, yeah, so it's clear that, so as to your point, the menu, so we now we have a connection to Delphi, right? So we will, anytime a menu gets changed and the components of the menu, it'll be a one-to-one match with Delphi. So then there's no, and then that's the only time I say, as Ileana mentioned, like they don't agree, so they come back and say they want. continental breakfast and suddenly some, they want an Asian breakfast, we don't have Asian breakfast on the Delphi menu, that'll be a custom menu that the conference service person has to agree with a call with the customer or however they see fit and accept it and put and we'll have a process to actually amend because those things will be anywhere as notes anyway. It will not, you know, you don't create new menus in Delphi. We just have it as nodes, so we like and then push that nodes to the nodes field in their file. those changes. And yeah, so, okay, so that's clear then. What we've been working on, and I guess since I think the group also probably got time. I'll add him another have his email. I'll add him for next week, Ash, and just so this way it's on his calendar.

### Ash Shaaban [26:42]

Great.

### Barath R. Bangalore [26:44]

Since we're already up to the two minutes, so this is really that much big detail, the nuances we're working on to get the sort of the detail, then we've sort of go through the process where you want to just show like an email comes in, we have the process to, you know, take a look at the detail. Fouzaan.

### Fouzaan Mohammed Hussain [27:01]

Yep, so when the emails go back and forth, we have got all of them over here. And let's say we've got some changes mentioned in the emails. So essentially what will happen is the AI would extract the changes and we can click on apply changes and it would put up a draft of what the changes are. being applied that are being applied and we would have each of the emails or the documents linked to each of the changes that are being made in the different versions per se that we go through. So, that's the idea behind it.

### Barath R. Bangalore [27:32]

And we're going to, as I was studying earlier, we'll enhance this further, Ash, where we'll have now you see the email, we'll email move to the right, it'll be two windows, and the left window will be what has been extracted and what has been put in. And then also we'll compact this into like a similar to Outlook, we'll have a thread rather than separate emails. So it's all nested amongst each other, you can see it. The, you know, the different nesting of the emails at

### Ash Shaaban [27:54]

Mm.

### Barath R. Bangalore [27:55]

thread, so to speak, and it'll have two tabs.

### Ash Shaaban [27:57]

Yeah.

### Barath R. Bangalore [27:57]

If there's different documents attached in the different tabs, you can then look at those interior documents, you can see that, and it'll go to the page where it's should which section it needs to sit in as well. We'll fine-tune that.

### Ash Shaaban [28:08]

Ohh.

### Barath R. Bangalore [28:10]

to make it.

### Ash Shaaban [28:11]

Makes sense to me, Ileana. I mean, I would think, is there an option? Go back to the email for a sec. Okay. Yeah, is there is there an option where you can? You can highlight click several of the emails and see the sum of all the changes.

### Fouzaan Mohammed Hussain [28:33]

We have it over here in the versions, different versions of the some of the

### Ash Shaaban [28:36]

Okay.

### Fouzaan Mohammed Hussain [28:38]

changes. It's like this. So these are the some of the changes for each of the versions. So in the first, second revision, so these are the changes that have been made. So it goes like this and we have the linked email.

### Ash Shaaban [28:52]

So, so, so what makes what makes a version going

### Fouzaan Mohammed Hussain [28:54]

Yeah.

### Ash Shaaban [28:56]

back to the earlier discussion, someone saying that can apply these changes?

### Fouzaan Mohammed Hussain [29:03]

Yep, when the changes are being made from the

### Ash Shaaban [29:05]

Uh-huh.

### Fouzaan Mohammed Hussain [29:06]

initial draft, it would be a version after the changes

### Ash Shaaban [29:08]

Hello?

### Fouzaan Mohammed Hussain [29:10]

are being made to that. And then if we have further, yeah.

### Barath R. Bangalore [29:12]

Yeah, no, but Fouzaan, I see a point, Ashley.

### Ash Shaaban [29:12]

Right, but...

### Barath R. Bangalore [29:15]

Do we need an approval process to accept? See, it comes from a customer. We need a flow to make sure that the conference service is the final person to accept the changes. Click that button.

### Fouzaan Mohammed Hussain [29:26]

Right. Which one?

### Barath R. Bangalore [29:28]

Good point, yeah. OK, actually, we'll work through that sequence. So, how do we ingest the change? Maybe we have a pending request in there to be approved or denied.

### Ileana Gaskill [29:41]

Yeah, or if you like say it has like a little Box where you can check like say it says theater or classroom and you can check the ones that you approve and then and not approve the others or.

### Ash Shaaban [29:55]

Mhm.

### Fouzaan Mohammed Hussain [29:57]

I mean, that's how it goes, actually. Let me just work it through. And then if we have any edits over here, we'll have those pop-ups over here actually. Just a second, sorry. We'll have the pop-ups over here, like we'll have a tick mark and we can reject or accept each of those over here

### Ash Shaaban [30:13]

Mhm.

### Fouzaan Mohammed Hussain [30:18]

and then we can head on continue.

### Ash Shaaban [30:20]

But this is on each individual email or each individual collateral that goes in or it's like what is Like I can see if the client sends like 4 emails, right? Is there a way to?

### Barath R. Bangalore [30:37]

Mm-hmm.

### Fouzaan Mohammed Hussain [30:37]

Mhm.

### Ash Shaaban [30:41]

You know, select the ones that you want and see what the total changes are of those four emails, or two of those four emails, the ones that came in, you know, today or something.

### Barath R. Bangalore [30:52]

That's a great point. I think maybe we need to think through how we acknowledge each, because you also want to acknowledge the customer for that each email, as far as the example you gave, to say, and the first one we accept all, second one we only accept two of the three, et cetera, right? So we may have to...

### Ash Shaaban [31:07]

I don't know, Ileana, I'm over my skis here. What do you think?

### Ileana Gaskill [31:09]

Yeah, no, I agree. With each email, there should be a way where we can, like, are we able to respond back to the customer in here and say, okay, we've received these changes. These have been accepted. The other ones,

### Barath R. Bangalore [31:24]

Yes.

### Ileana Gaskill [31:27]

you know. We don't have this, you know, but this is an alternative for you.

### Barath R. Bangalore [31:32]

Correct, yeah, the idea is to do that. Yeah, the emails will have, we can send it back from here, accepting these and then giving the formatting what we can, just exactly what you said.

### Ileana Gaskill [31:40]

Okay.

### Barath R. Bangalore [31:41]

To that, we have a that's our design.

### Ash Shaaban [31:44]

But I guess you know where I was going is that if each email, you don't want to be overly containerized, right? Because these are very fluid discussions, right? So to the extent that, you know,

### Barath R. Bangalore [31:52]

Correct. Kunal.

### Ash Shaaban [31:56]

4 emails are kind of going back and forth on like, you know, a handful of topics that together that they might be. It. Be a unit where you want to see the sum of all the changes across, you know, the last two days, right? Rather than look at email A and see the

### Barath R. Bangalore [32:13]

Goodnight.

### Ash Shaaban [32:15]

changes, email B, see the changes, and you might want to be able to see that in one kind of cohesive view, or you may not. Right, so to be able to say, okay, check, check, check, and then see what the sum of those changes would be. Right, Ileana?

### Ileana Gaskill [32:32]

Yeah, I mean, I know for me, I'm more of a... like an Excel view type of person where I just like to see things in a list and be able to check the, you know, check those off. But some people want to. are okay with this. I'm more of like, you know. vertical, like, let me just go down the list and see what they want and just make sure I've addressed all of these.

### Barath R. Bangalore [33:02]

Yeah, we can do that. We'll that email thing will collapse it and we'll probably keep a list of sort of the evolution of the things and have a master list of saying on day by by date these were the changes requested,

### Ileana Gaskill [33:11]

Just.

### Barath R. Bangalore [33:14]

accepted, rejected, or alternative. Basically, we should accept alternative,

### Ileana Gaskill [33:16]

Yeah.

### Barath R. Bangalore [33:19]

maybe that's a better word to use rather than rejecting, right? You want to say. Rather than say no, we'll say, no, here's an option for that plan B.

### Ileana Gaskill [33:27]

Mhm.

### Barath R. Bangalore [33:28]

So we can have an option for that. So yeah, great point. We can design that differently. Okay. Okay, so we have, so by next week we'll have all these things laid out for you actually to show and then, yeah, go to the bit. So this is where I was going back to Ileana to your question. So then if it's gone in as a draft, then we can actually go in and pull the BEO from. Delphi look and feel. So this way, this is the familiar look everybody has.

### Ileana Gaskill [34:03]

Okay, yeah.

### Barath R. Bangalore [34:06]

And then we can think of how we get this. Do you, if we can actually throw in a DocuSign doc, you know, a connection as well, if needed be, so then electronically they can sign for this.

### Ileana Gaskill [34:18]

Okay.

### Ash Shaaban [34:20]

Just one UI note, you might want that approve BO submit to be headered so that as you scan down, it's still there.

### Barath R. Bangalore [34:29]

Till the top, correct? Yeah, yeah, we will find find exactly, yeah.

### Ash Shaaban [34:36]

Okay.

### Ileana Gaskill [34:36]

And who sees, this is just for us to see, right? The customer doesn't see approve, print, or submit.

### Barath R. Bangalore [34:44]

No, this is internal, correct. Yeah, and I think we'll have a second one that

### Ileana Gaskill [34:46]

Okay. The.

### Barath R. Bangalore [34:49]

once it's approved internally and accepted, we'll send this to the client to get them to sign off on it.

### Ileana Gaskill [34:56]

Okay.

### Barath R. Bangalore [34:59]

But it was a two-step process. There is internal approval. This is their approval.

### Ash Shaaban [35:06]

And Ileana, is that is that DocuSigned? Is that is that printed out and?

### Ileana Gaskill [35:07]

Okay.

### Ash Shaaban [35:14]

physical and sent back, like how do you guys normally do that?

### Ileana Gaskill [35:19]

Typically, the BEO is more internal. The Banquet check is typically what is

### Ash Shaaban [35:23]

Mmh.

### Ileana Gaskill [35:25]

signed because it has the final charges. And.

### Ash Shaaban [35:30]

Okay, so this client signature thing here isn't.

### Ileana Gaskill [35:33]

Not every hotel has a client sign off on the BEO, but it, in my opinion,

### Ash Shaaban [35:34]

.. Okay.

### Ileana Gaskill [35:39]

it should be signed off so that there's no back and forth. So it, you know,

### Ash Shaaban [35:42]

Yeah, yeah.

### Ileana Gaskill [35:45]

they have. Um, DocuSign is fine, or...

### Ash Shaaban [35:51]

Adobe Sign or whatever, yeah.

### Ileana Gaskill [35:52]

Yeah.

### Barath R. Bangalore [35:53]

At the moment, if I'm not mistaking, most hotels, they would send this as a copy to the client and get a physical signature just to accept all these things are here. What they say,

### Ileana Gaskill [36:01]

Mhm.

### Barath R. Bangalore [36:01]

what they want is what we're giving them, so to speak. I think they usually have the price; there's another one that has the price in it, right? No.

### Ileana Gaskill [36:09]

Right, that's the banquet check, yeah.

### Barath R. Bangalore [36:11]

Yeah.

### Ileana Gaskill [36:12]

And we also have a booking check that has the guest room information and the

### Barath R. Bangalore [36:14]

Mmhm.

### Ileana Gaskill [36:17]

banquet information dependent on what they're asking for.

### Barath R. Bangalore [36:21]

Right, so Fouzaan, you need to pull up that by, you know, we need to pull that as well for the API. The language check, so then that can be sent with the, if needed, with both this and that to the client to get it like a DocuSign process.

### Ileana Gaskill [36:37]

And I know most hotels want that sign because that's what they're going to go

### Fouzaan Mohammed Hussain [36:38]

Okay.

### Ileana Gaskill [36:43]

off to put the final numbers into the POS system as well as the actuals into Delphi

### Barath R. Bangalore [36:45]

Mhm.

### Ileana Gaskill [36:49]

so it matches.

### Barath R. Bangalore [36:50]

Okay. So, okay, perfect. All right, we have, we'll get a good stage going. So, Abdullah, if you don't mind sending Ileana the details on the sandbox, what you need. Ileana, what do you need from him?

### Ileana Gaskill [37:02]

So the sandbox, it just said it hadn't been logged in in 90 days and they're asking me, like it's sending me an email asking if you still needed it. So the original.

### Barath R. Bangalore [37:10]

We do, yeah.

### Abdullah Maqsood [37:12]

Dunn.

### Ileana Gaskill [37:13]

details that I sent to log in, if you still have that, you would just need to log in. But if you don't have it,

### Abdullah Maqsood [37:19]

Um...

### Ileana Gaskill [37:19]

then I'll have to reset it.

### Barath R. Bangalore [37:20]

No, no, we do, but we need the API access that you just

### Abdullah Maqsood [37:21]

Yeah, and...

### Barath R. Bangalore [37:23]

apparently you need to set us up on the API first as an admin.

### Ileana Gaskill [37:26]

in there. Can you just send me the directions and

### Barath R. Bangalore [37:27]

Yeah.

### Ileana Gaskill [37:29]

then I'll make sure that the sandbox is set up that way.

### Abdullah Maqsood [37:33]

Yeah, sure.

### Ash Shaaban [37:35]

Yeah.

### Barath R. Bangalore [37:37]

Okay, and then we'll also look at the Banquet Check API and pull that as well in the front. So you can see both. Yeah.

### Ileana Gaskill [37:43]

Okay.

### Barath R. Bangalore [37:47]

Okay, then so Ash just expect to see and Ileana just a cancellation of this series and I'll create a new series now starting next week.

### Ileana Gaskill [37:54]

Fantastic. Thank you.

### Ash Shaaban [37:54]

Great. Thank you so much.

### Barath R. Bangalore [37:56]

Thanks, Bill. Bye.

### Ash Shaaban [37:57]

OK.

### Ileana Gaskill [37:58]

All right, bye-bye.

### Barath R. Bangalore [38:07]

Okay, so we have a bit of work to be done.
