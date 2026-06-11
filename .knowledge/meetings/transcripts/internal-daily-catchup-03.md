# Internal Daily Catchup #3

**Category:** Internal Daily Catchup  
**Source:** `Conference Service - Internal - Daily Catchup (3).vtt`  
**Speakers:** Abdullah Maqsood, Barath R. Bangalore, Hande Yilmaz, Kasun Wimaladarma, Lahiru Sandaruwan, Nazeefa Anees, Sasindu Sandakalum  
**Duration:** 00:15 - 25:06  
**Segments:** 147

---

### Lahiru Sandaruwan [00:15]

Hello.

### Hande Yilmaz [00:19]

I love you.

### Barath R. Bangalore [03:56]

Hi Hande, I said.

### Lahiru Sandaruwan [03:58]

Hi everyone. I am, I am.

### Kasun Wimaladarma [04:13]

Uh. Alright, so Andy, did you get a chance to have a look and?

### Hande Yilmaz [04:23]

Yes, I am finished with the admin side in the portal. I haven't committed yet. I will open a branch and then do the PR

### Kasun Wimaladarma [04:33]

OK, great.

### Hande Yilmaz [04:39]

and.

### Kasun Wimaladarma [04:40]

Yeah, you have it running on local. Can we see?

### Hande Yilmaz [04:43]

Yeah, I can show it. Can you see my screen?

### Kasun Wimaladarma [04:55]

Yeah.

### Hande Yilmaz [04:57]

OK, so it's basically the the same flow that we have from the Miro at the moment. So I have of course blocked by back end with the data since it's not ready yet. So I have mocked the data. And took some notes for the back end. What's basically needed. I have an ND file for that. So this is the view. That we already have, I think also in the previous portal. And. Yep, so.

### Kasun Wimaladarma [05:44]

Mm.

### Hande Yilmaz [05:44]

The just the front end. There is no real data at the moment, just mocked everything. Yeah, but they all just. Oh, working like um.

### Kasun Wimaladarma [06:05]

OK.

### Hande Yilmaz [06:08]

With the on this panel also. And.

### Barath R. Bangalore [06:17]

Is this all in like in React or is it in what do you call?

### Hande Yilmaz [06:17]

But.

### Barath R. Bangalore [06:22]

Uh, HTML.

### Hande Yilmaz [06:24]

It's in react.

### Barath R. Bangalore [06:27]

OK.

### Hande Yilmaz [06:31]

And yeah, so this flow is ready. I will start with the client portal. Today and hopefully get ready until tomorrow. That's what my plan is. I have the view so it should be fairly easier and I will get these the notes I have for the back end and what is needed for the front end to show to defaults on. I think he's not online at the moment.

### Kasun Wimaladarma [07:04]

OK. Yeah. And under you can you prepare something like what do you expect from the back end

### Hande Yilmaz [07:10]

Yeah.

### Kasun Wimaladarma [07:17]

back end to return?

### Hande Yilmaz [07:18]

Yeah, yeah, I already did for this admin blow. I will just hand it over to the Fazlan and Nazifa also and share it on the

### Kasun Wimaladarma [07:24]

Mhm.

### Hande Yilmaz [07:27]

channel as well, so.

### Kasun Wimaladarma [07:32]

OK, is Fauzan here? No, Fauzan not here. Abdullah, did you get a chance to talk to Fauzan?

### Abdullah Maqsood [07:41]

Um, no, Kasun, I think it was not, uh, much available today. I did take a look at the back end that the production line created and I have

### Kasun Wimaladarma [07:52]

Mhm.

### Abdullah Maqsood [07:54]

done a few changes to the models because what I had in mind the. Yeah, I had catered things a bit differently, so I've catered those models and then I've also started working on the API thing to pull the data. So once Hande's done. Uh, with this client site, by tomorrow you're saying under, right?

### Hande Yilmaz [08:21]

Yeah, is what my plan. I think I'll I could be finished later

### Abdullah Maqsood [08:24]

Then you can yeah then you can just let me know what data you need as well.

### Hande Yilmaz [08:26]

today.

### Abdullah Maqsood [08:30]

It will probably be the ones in the drop down and stuff. I will share the model and also the database tables with you.

### Hande Yilmaz [08:40]

OK.

### Abdullah Maqsood [08:40]

Where I have populated the data from that file and then you can use it to get the data on the front end. But Kasun, should I work on the back end API as well or should I ask for XAM?

### Hande Yilmaz [08:58]

Let's do it for them.

### Kasun Wimaladarma [09:01]

Maybe you can you can guide him.

### Abdullah Maqsood [09:01]

OK.

### Kasun Wimaladarma [09:04]

Right, but he should be doing this Fauzan and

### Abdullah Maqsood [09:05]

Yeah, yeah, I didn't have.

### Kasun Wimaladarma [09:08]

Lahiru both.

### Abdullah Maqsood [09:11]

Oh, OK. So then I I will be like I'm almost done with the back end, so I will then let Fauzan know the the APIs that he needs to create for Hande.

### Kasun Wimaladarma [09:24]

So. Yeah, what is your feedback about the back end created from the production line?

### Abdullah Maqsood [09:33]

Uh, not good, Kasun. It's it's not getting the complete context I would say of the business logic because the way it's it has created the models, it's nowhere near what we want in the models to be.

### Kasun Wimaladarma [09:57]

Oh, is it then?

### Abdullah Maqsood [09:58]

It's it has included a lot of extra details and it it it has merged related details into the into a single table, although they are related but they should be kept in separate tables. Separate tables.

### Kasun Wimaladarma [10:17]

What do you think? From where it showed like what's wrong with the context?

### Abdullah Maqsood [10:33]

The document that I created right the conference one and in that document I was

### Kasun Wimaladarma [10:37]

Correct. Correct.

### Abdullah Maqsood [10:40]

not very comprehensive about the relationship between the data. So if I would have given a detailed. Relationship there between the data and the flow between the different steps then it would have captured it. But I have since I was I just created the document to give an overview. I was not able to include the exact relationship between the data. In that document.

### Kasun Wimaladarma [11:11]

Mhm. Yeah, uh. Right. Before the admin side, those APIs can we start implementing because the front end is ready for that already.

### Abdullah Maqsood [11:41]

Um. Yes, Fauzan can like start developing those and I will be able to populate the table as well by that time that he will just need the schema right? So I can give him the schema. We can use that schema to start working on the back end and then I will try and populate the data as soon as possible for that as well.

### Kasun Wimaladarma [12:19]

Yeah, uh.

### Abdullah Maqsood [12:23]

So the the changes to the models that I have done,

### Kasun Wimaladarma [12:24]

I mean.

### Abdullah Maqsood [12:27]

should I like I will create a separate branch and push it there so and create a PR maybe? How should I do that?

### Kasun Wimaladarma [12:39]

Just create a feature brunch and push whatever you call.

### Abdullah Maqsood [12:43]

OK.

### Kasun Wimaladarma [12:43]

Later we will get it today.

### Abdullah Maqsood [12:46]

OK. And I've not um like. Created the model for the user authentication and stuff, because that probably is going to be a discussion between Fauzan, Sasindu and everyone. I was just dealing with the data that's supposed to come from Delphi.

### Kasun Wimaladarma [13:18]

Can we not reuse the existing one? It should be right.

### Abdullah Maqsood [13:22]

Yeah, yeah, we can.

### Kasun Wimaladarma [13:28]

Yeah. OK then Hande from your side, you'll be working on this client side one. Also this this will be a common task. I mean can you look at the? SSO part as well in one of our existing flow and try to implement that into this conserve portal also. It is already there in sales portal. SSO login.

### Hande Yilmaz [14:13]

OK, OK, I will. OK, I will have a look.

### Kasun Wimaladarma [14:17]

Yeah, because this is not only for these two portals. So anywhere in future if you are developing a portal, SSO is required.

### Hande Yilmaz [14:27]

OK.

### Kasun Wimaladarma [14:28]

Just have a look and try to get that into this portal in sales.

### Hande Yilmaz [14:32]

OK.

### Kasun Wimaladarma [14:34]

Do we already have it in the new version or not Sasindu? Is it going through SSO or not?

### Barath R. Bangalore [14:42]

So custom sorry I'm just I'm I'm gonna drop actually we'll take another call Sir

### Kasun Wimaladarma [14:47]

OK, yeah.

### Barath R. Bangalore [14:47]

one just one quick question in the portal that you did Hyundai before I jump you are going to the you know yesterday we talked about or maybe I don't know when it was we need to have that emails thread and all that right in the in the scene to be seen. That's still to be worked on, correct?

### Hande Yilmaz [15:06]

It's yes, but I think I just followed the mirror designs at the moment, so. I think we need to come up with the final decision on that in terms of the where to put on UI and then I can start implementing.

### Barath R. Bangalore [15:24]

OK. I think we should use the, I think in the if you look in the portal, so basically follow the logic in the sales portal where on the right side you

### Hande Yilmaz [15:31]

OK.

### Barath R. Bangalore [15:32]

in the left you see the output, right you see the e-mail.

### Hande Yilmaz [15:36]

Mhm.

### Barath R. Bangalore [15:36]

A 10th floor we can follow.

### Hande Yilmaz [15:39]

OK, I will then try to do at that too.

### Barath R. Bangalore [15:40]

Yep. OK. All right. I have to jump. Sorry. I'll talk to you guys later. Thank you. Bye.

### Hande Yilmaz [15:48]

Bye.

### Kasun Wimaladarma [15:48]

OK. Hmm. No, I was asking in this new one, do we have SSO? Your voice is not clear Sir. OK, we have it. OK. Um.

### Sasindu Sandakalum [16:13]

But the proper SSO is not there. In the CapEx you can see the proper SSO with the HTTP only cookie hiring and cycling and these kind of things.

### Kasun Wimaladarma [16:34]

OK, OK. And I'll I'll share you another repository. You can just look into the only to the SSO part from there.

### Hande Yilmaz [16:48]

OK. Which repo you mentioned, Kasun? The regular set. OK, OK.

### Kasun Wimaladarma [16:51]

I'll I'll send you the link. Yeah. Um.

### Abdullah Maqsood [17:05]

As soon since was not there today, we did not have the Delphi API QT.

### Kasun Wimaladarma [17:05]

It. Oh, it didn't happen, OK.

### Abdullah Maqsood [17:17]

Mm.

### Kasun Wimaladarma [17:19]

Today KKT for data for API, right?

### Abdullah Maqsood [17:22]

Yeah, chargeback. We went ahead because Lehru was there and like. I just recorded it so Farzan can go through it, but API I thought that it's important for Farzan to be there.

### Kasun Wimaladarma [17:41]

OK. Yeah. And Abdullah, can we show Hyundai the our our sales portal and just explain the expectation to show that e-mail preview in this in the console? So we can have some uh. Take a test of guidance, I would say.

### Hande Yilmaz [18:12]

Um. Yeah, that that will be great.

### Abdullah Maqsood [18:15]

Right now.

### Kasun Wimaladarma [18:16]

Yeah.

### Abdullah Maqsood [18:17]

But then the old portal has it in a different way. The new version that is supposed to be, it's going to be in tabs, right? Like right now, let me show you how it is. Right now it's like this.

### Kasun Wimaladarma [18:40]

Oh yes, no, no, not this. I mean it. It should be open in the site.

### Abdullah Maqsood [18:44]

Yeah. Yeah, yeah, I don't have that one.

### Kasun Wimaladarma [18:46]

Where is that?

### Abdullah Maqsood [18:49]

Exactly.

### Kasun Wimaladarma [18:49]

Who was sharing screen today? Sasindu, do you have it?

### Sasindu Sandakalum [18:58]

Anyone.

### Kasun Wimaladarma [19:00]

Sales sales that e-mail preview from from the side panel it opens right?

### Sasindu Sandakalum [19:03]

Uh. OK. Yeah. It's not right.

### Kasun Wimaladarma [20:55]

Yeah, yeah. Something like this Hande like we need to show the e-mail in in a side view and then the extracted information in the other side so we can just the user can just see what is extracted. We have to come up with something. We we don't have exact defined prototype

### Hande Yilmaz [21:21]

Yeah, OK, so.

### Kasun Wimaladarma [21:26]

for this. This is how it looks like. Just just giving you idea.

### Hande Yilmaz [21:28]

Yeah, mhm.

### Kasun Wimaladarma [21:30]

This is how it should be.

### Hande Yilmaz [21:32]

So do you want just dividing this two into two panels? Kind of layout to show the e-mail on the right. OK.

### Kasun Wimaladarma [21:39]

Yes, yes this this e-mail how it is getting returned to front end. Anyone knows that is it?

### Sasindu Sandakalum [21:49]

They'll send point.

### Kasun Wimaladarma [21:50]

This is from blub, right?

### Abdullah Maqsood [21:54]

It's like, uh.

### Kasun Wimaladarma [21:54]

In the endpoint as a response, what we get a blog path or the content?

### Sasindu Sandakalum [21:55]

Yeah, the.

### Nazeefa Anees [22:00]

Oh, it's a blog part.

### Sasindu Sandakalum [22:00]

Oh.

### Kasun Wimaladarma [22:02]

OK, OK.

### Nazeefa Anees [22:03]

I mean block part of the folder and you're using the specific keywords like

### Kasun Wimaladarma [22:07]

Uhuh.

### Nazeefa Anees [22:09]

how we save it like we have specific ways we save the naming convention using that it's on the front end. Think the API is handling that right Abdullah?

### Kasun Wimaladarma [22:20]

Hmm, OK.

### Abdullah Maqsood [22:25]

Yeah.

### Kasun Wimaladarma [22:27]

So here say same thing will happen in. Console. Also we will need to send the API call. That API response will have a BLOB container path. In the BLOB container path we will have a HTML file. That HTML contains this e-mail content like what we do is when we receive a e-mail we are saving it into blob as HTML. Then that HTML path we are sending as the response to that API, so from front end. When we get that HTML part, we can just display it, display the content here.

### Hande Yilmaz [23:10]

Yeah, OK. But still we we don't have it in the conference service at the moment.

### Kasun Wimaladarma [23:15]

Mm. No, no, we we don't have it. Yeah, what we can do is.

### Hande Yilmaz [23:26]

I can also, uh, implement it with the mock data.

### Kasun Wimaladarma [23:31]

Yeah, just just mock HTML I think you can use.

### Hande Yilmaz [23:36]

Mhm. OK, I will also have a look on that.

### Kasun Wimaladarma [23:46]

Yeah, then client flow and this thing is a e-mail showing thing. We'll just make these two tasks priority. SSO thing the it's not high priority. Later we also we can have a look but I will send you a reference where to look.

### Hande Yilmaz [24:02]

OK.

### Kasun Wimaladarma [24:04]

And from uh. Abdullah and Fawzan site. Please try to get sync with Fawzan and get this moving right.

### Hande Yilmaz [24:15]

OK.

### Abdullah Maqsood [24:16]

Yeah.

### Kasun Wimaladarma [24:18]

It. Yeah, then we will, we will, we will see the. Outcome tomorrow and we can discuss how we handle the client call on Monday. Right. Any questions, guys? Sanday, Abdullah, I know.

### Abdullah Maqsood [24:51]

I think.

### Hande Yilmaz [24:55]

I'm also good from my side.

### Kasun Wimaladarma [24:55]

Yep. OK. OK, team that. Thank you. Bye then.

### Hande Yilmaz [25:02]

Thank you.

### Abdullah Maqsood [25:04]

Thank you. Bye.

### Sasindu Sandakalum [25:04]

Thanks. Bye.

### Hande Yilmaz [25:05]

Bye.

### Lahiru Sandaruwan [25:05]

It's not.
