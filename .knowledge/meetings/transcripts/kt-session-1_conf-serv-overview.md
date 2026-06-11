# KT Session 1 — Conf Serv Overview (2026-01-14)

**Source:** `Conf Serv KT.vtt`  
**Speakers:** Abdullah Maqsood, Fouzaan Mohammed Hussain  
**Duration:** 00:03 - 17:37  
**Segments:** 111 (merged from consecutive same-speaker lines)

---

### Abdullah Maqsood [00:03]

This is Delphi. This is basically a CRM which is used by Highgate. Do you know about Highgate?

### Fouzaan Mohammed Hussain [00:12]

No, no, I I haven't heard of it in the meetings,

### Abdullah Maqsood [00:12]

8.

### Fouzaan Mohammed Hussain [00:15]

but I don't know what exactly it is.

### Abdullah Maqsood [00:18]

OK. So Hyatt Hotels is one of our client and

### Fouzaan Mohammed Hussain [00:21]

Uhuh.

### Abdullah Maqsood [00:22]

they are basically a like a group which owns, not even owns. They basically manage a lot of hotels in in the US including the Marriott,

### Fouzaan Mohammed Hussain [00:33]

Mhm.

### Abdullah Maqsood [00:35]

Hyatt and others. So a lot of hotels come under them and they just do the management stuff.

### Fouzaan Mohammed Hussain [00:41]

OK.

### Abdullah Maqsood [00:42]

So this is the CRM which they use. Its name is Delphi. It's usually referred to as Delphi and it's built on Salesforce.

### Fouzaan Mohammed Hussain [00:51]

OK.

### Abdullah Maqsood [00:52]

So the other project that we are working on is the project. In that project what happens is an RFQ comes in. RFQ is request for code. Whenever someone wants to book some rooms in a hotel, they send in an e-mail to the salesperson asking for the rates. Then the Dom codes the rates and send out the like send the rates to the salesperson and then a proposal is generated and sent to the client. That's a very small flow that I can tell you.

### Fouzaan Mohammed Hussain [01:25]

OK.

### Abdullah Maqsood [01:29]

For that project, it's not as simple as it sounds. It has a lot of nuances to it, but for now I think that's like OK if you just know like. This thing for that project. So like similar to how the inquiries come in for rooms, the inquiries also come in for meeting spaces like if if any company wants to have a meeting in one of the hotels. They will ask for a meeting space in the hotel. So this project is mainly related to that. So in the first phase what happens is the

### Fouzaan Mohammed Hussain [02:04]

OK.

### Abdullah Maqsood [02:10]

client calls the salesperson. They the salesperson believes them about the meeting spaces and other stuff availability on. On the dates and everything and then they sign a informal contract between them, right? An informal contract is signed between the hotel and the client and then that hotel is entered into Delphi. So once that step is done from that, from that point our project will come into play. So what will happen is as soon as a contract is signed, we will have to like on daily basis pull the signed contracts from Verify using APIs. And send an intro e-mail to the client with the link to the portal. So we have a portal, a sales portal which we use for the sales project. We will have the. Uh concept project on this portal as well. Uh. Before I go into more details, can you explain like what are your expertise? Are you more of a back end guy or front end guy?

### Fouzaan Mohammed Hussain [03:25]

I'm more of a back end guy. I've dealt with database designing, creating back end stuff, cybersecurity auditing and all of this.

### Abdullah Maqsood [03:31]

OK.

### Fouzaan Mohammed Hussain [03:32]

So I'm more deep into the back end side, but I've got an idea on the front end side as well. But back end is where my expertise lies

### Abdullah Maqsood [03:38]

So, so our back end is on Django, so you will be able to work on that,

### Fouzaan Mohammed Hussain [03:39]

in. Yep, yeah, I I work on Django itself. I'm extensive on the Django.

### Abdullah Maqsood [03:43]

right? OK, perfect. Yeah. So then what will happen is once the e-mail goes to the client, they will have a link there to like go to the portal once they click that link. We need to check whether the link is valid or has it been expired. If it's expired then we we will not allow the client to make any changes to the details, but they will be able to see it.

### Fouzaan Mohammed Hussain [04:16]

Mhm.

### Abdullah Maqsood [04:20]

In case the in case the link is valid, they will be able to make the changes. I will first go through this flow and then I will show you the screenshots. Is it OK or do you want me to go step by step?

### Fouzaan Mohammed Hussain [04:32]

Yeah, yeah, no, anything works. I can get my head around it.

### Abdullah Maqsood [04:37]

OK, OK. So then when the client goes to the portal, they will have the option to fill in a few fields. They have two options. Either they can fill the form that we have on the portal or they can upload their agenda. This part will be tweaked a little that instead of just allowing for upload of PDF or anything, we will also allow them to copy paste in a free text area on the portal and we will also allow them to enter links like for Google sheet and stuff. So they will be able to upload anything on the portal and then we will do the extraction from whatever document they have uploaded to fill in the required fields and whatever is missing we will prompt them on the on the portal itself to fill the remaining fields. So after this is done, they will have a review kind of section and then once they have reviewed everything they will mock BO will be generated for them. BO stands for Bank Event Order.

### Fouzaan Mohammed Hussain [05:47]

Mhm.

### Abdullah Maqsood [05:47]

So a mock VO will be generated. I will also show you the example if I have one open. Just give me a minute.

### Fouzaan Mohammed Hussain [05:56]

So this project has started or we are starting on it now?

### Abdullah Maqsood [06:01]

The requirement gathering is done. We have even started a bit of development, but we paused it and now we will be resuming the development.

### Fouzaan Mohammed Hussain [06:11]

Got it, got it.

### Abdullah Maqsood [06:12]

So this is a sample of a event order. We will need to have this kind of a format on the portal. So once they have done this, this is the client side. Once they have generated the the mock VO is generated, they will be able to submit the mock VO to the hotel for review. In the meanwhile what functionalities we will give to the hotel is if. Like they will be able to track the activity related to a a contract on the portal. If they see that our deadline is approaching, they can send reminder emails to them and even if the client has submitted something and the hotel wants them to change. A field, we will also have to give the hotel an option to ask for a revision from the client. So that's on hotel side and then once like the hotel has done the review, they have approved it. They and the they will have the option to update it on Delphi and then we will put in all the details that we have gathered from the client onto the Delphi again using APIs.

### Fouzaan Mohammed Hussain [07:27]

Got it.

### Abdullah Maqsood [07:28]

So that's an overall flow. Yeah, I will fine tune the flow as well. There are a lot of extra steps in there. So from us like portal side, I've I've already done a mockup. We will be more or less using the same UI and then we just need to connect it with the back end and everything. So this is from the client side how it will look. If they have multiple events, all the events will be listed on the left side and the first page will be an overview of the event with all the details. They have agreed upon in the initial call with the salesperson and all of this information we will be pulling from Delphi in the very first step. Then this will be the second step. We have mainly 4 sections, the room setup, the catering selection, the beverage. Section and then the audiovisual equipment. We will need to pull all of these details for the particular hotel from Delphi again using APIs and populate these drop downs using those options.

### Fouzaan Mohammed Hussain [08:34]

Mhm.

### Abdullah Maqsood [08:39]

And in like if they don't want to fill this form,

### Fouzaan Mohammed Hussain [08:40]

Got it.

### Abdullah Maqsood [08:43]

they will have this section as I mentioned before to upload their own agenda and then we will extract it for them and fill these fields. If something is missing we will show it to them in a highlighted way that.

### Fouzaan Mohammed Hussain [08:53]

Mhm.

### Abdullah Maqsood [08:58]

This field was not able to extract so you have to fill it manually. Once they do that then they will have just a simple preview and then a VEO

### Fouzaan Mohammed Hussain [09:04]

Mhm.

### Abdullah Maqsood [09:09]

preview and then they will be able to submit it to the order. This is a very simple flow, but there are a few more details to this as we go along. I will we will let you know all of those. Then this is the hotel side. Here we need to constantly sync the signed contracts from Delphi. We also have this refresh button here for allowing the salesperson to manually do a refresh if they have just signed a

### Fouzaan Mohammed Hussain [09:42]

Mm-hmm.

### Abdullah Maqsood [09:44]

contract and it's not available on our on our portal. Then the contracts will be sitting under these headings based on their status. This is the main dashboard that they will have. Then the rest of the screens are more or less similar. They will just have a few extra options like send this, send reminder e-mail. Or if it's the very first time, they will also have the option to send e-mail with the portal link to the client and they will be able to see what the

### Fouzaan Mohammed Hussain [10:14]

Mhm.

### Abdullah Maqsood [10:16]

client has submitted. They will be able to accept it, reject it. In case they want to add a note, they can add a note which. Will be reflected on the client side so they can make the changes accordingly and then once they have seen everything they can just uh approve it and submit it to Delphi and then it will be built into Delphi.

### Fouzaan Mohammed Hussain [10:37]

All right.

### Abdullah Maqsood [10:38]

So this is an overall overview of this project. Mostly you and I will be working on this. I'm not sure if there's anyone else as

### Fouzaan Mohammed Hussain [10:48]

Mhm.

### Abdullah Maqsood [10:52]

well, so. I will try and lead the client meetings and work on the front end portal side.

### Fouzaan Mohammed Hussain [11:01]

Mhm.

### Abdullah Maqsood [11:02]

And since you are not yet familiar with the Salesforce APIs, I will do the initial setup for those and then I will also, you know, explain you how those work so you can also work on them.

### Fouzaan Mohammed Hussain [11:15]

Yeah, that sounds good.

### Abdullah Maqsood [11:17]

I think I also have. Do you have access to the PM tool?

### Fouzaan Mohammed Hussain [11:20]

Yeah, yeah, I do.

### Abdullah Maqsood [11:22]

OK, I've also laid out the plan here of the you know this one. Of the major tasks that we have with the timelines, I will share the code base with you. Just go through this Miro flow. I think we also have the client meeting recordings. If you want to go through them, you can go through them.

### Fouzaan Mohammed Hussain [11:43]

Mhm.

### Abdullah Maqsood [11:46]

If you have any questions, just let me know.

### Fouzaan Mohammed Hussain [11:49]

That sounds good.

### Abdullah Maqsood [11:52]

And then we can start working on the project. So we have the meeting next Monday. We have to start working on this at latest by tomorrow, so we have something to show to them on Monday.

### Fouzaan Mohammed Hussain [12:06]

Got it.

### Abdullah Maqsood [12:08]

Yeah. So I will like since you will be working on the back end.

### Fouzaan Mohammed Hussain [12:13]

OK. Mhm.

### Abdullah Maqsood [12:20]

Just go through this flow again and and try if you know try to list down the things that you think will be needed from the back end that you will have to work on so that I also get an idea.

### Fouzaan Mohammed Hussain [12:33]

Yeah, so this will be a standalone separate application or it's gonna be integrated onto the sales portal?

### Abdullah Maqsood [12:42]

It will be within the sales portal, so you will have to.

### Fouzaan Mohammed Hussain [12:44]

OK, so we will have to add on to the sales portal whatever we are gonna add, it's gonna be like that.

### Abdullah Maqsood [12:53]

I didn't get it. Um. Um.

### Fouzaan Mohammed Hussain [13:04]

And we'll have to add whatever tables we are gonna add or whatever the logic, OK.

### Abdullah Maqsood [13:07]

Yes, exactly. The database will be the same, but the tables will be different. We might be using some of the tables from the sales project, but I need to see which tables we can use

### Fouzaan Mohammed Hussain [13:16]

Right, right.

### Abdullah Maqsood [13:21]

because. The sales project is to is a bit of mess right now. We need to do the restructuring there as well,

### Fouzaan Mohammed Hussain [13:27]

Mm-hmm.

### Abdullah Maqsood [13:30]

so I don't want that to affect this project.

### Fouzaan Mohammed Hussain [13:34]

Alright.

### Abdullah Maqsood [13:35]

Yeah, just just go.

### Fouzaan Mohammed Hussain [13:38]

So when's the deadline for this? Like how? What's the timeline deadline or whatever?

### Abdullah Maqsood [13:44]

Uh, so the overall deadline is the like starting from I would say, uh, what's today? 21st. Yeah. We I would say we have until 23rd of April. So the idea is to complete the client side in one month like by 23rd of March

### Fouzaan Mohammed Hussain [14:05]

OK. Mhm.

### Abdullah Maqsood [14:10]

and then the hotel side in another month. It's not a very you know hard and fast timeline but we. Like it's better if we follow this.

### Fouzaan Mohammed Hussain [14:23]

Right, right. Got it.

### Abdullah Maqsood [14:25]

I've also like broken up the tasks here with the duration. So I will also like this is just for the client side.

### Fouzaan Mohammed Hussain [14:30]

Mhm.

### Abdullah Maqsood [14:32]

I will also add it for the hotel side and we can go through this list again tomorrow. We can divide the task amongst ourselves.

### Fouzaan Mohammed Hussain [14:38]

Mhm. Yeah, sounds good.

### Abdullah Maqsood [14:41]

And see how we can work. Yeah. In the meanwhile, you know, if you could just create a list of things that you think we need to implement on the back end so I can also get a sense of. And you know how much you have understood the whole flow and all of that.

### Fouzaan Mohammed Hussain [15:03]

But then I will need to you know go through the sales portal and what are the data points I can collect and how the sales force is being integrated. I'll need some more on that like how it works on the back end side right now and how the sales force is being integrated and. How the data is flowing over there?

### Abdullah Maqsood [15:20]

Yeah, so for that, don't worry about the Salesforce. That's a simple setup that I will do because like it's everything is set up, it's just new API endpoints that we need to use and I will have a list of those endpoints. I will start documenting on the conference so you will have everything there.

### Fouzaan Mohammed Hussain [15:45]

OK.

### Abdullah Maqsood [15:47]

Yeah, you can go through the portal code. Yeah, I will share the the repositories with you.

### Fouzaan Mohammed Hussain [15:56]

Mhm.

### Abdullah Maqsood [15:57]

I don't remember if I pushed the console code to this as well. I will need to see. OK, I will give you the repositories for now. You can just go through the sales portal, but don't get confused too much because every component that we will be working on will. We will start basically from scratch for this project,

### Fouzaan Mohammed Hussain [16:21]

OK, OK.

### Abdullah Maqsood [16:21]

although the code base and everything is same, but we will start everything from scratch.

### Fouzaan Mohammed Hussain [16:24]

Mhm. Mm-hmm. Got it. OK, so what's the e-mail for the Miro login?

### Abdullah Maqsood [16:32]

Yeah.

### Fouzaan Mohammed Hussain [16:35]

Can you share that?

### Abdullah Maqsood [16:37]

Yeah, just give me a minute. I should I save this on the? Oh yes, I have it. Also, Fauzan, do you understand Urdu?

### Fouzaan Mohammed Hussain [16:51]

Mhm. Yeah, I do. I speak Urdu itself. I'm from Hyderabad, India.

### Abdullah Maqsood [16:56]

Oh, OK, yeah, then it will be easier to communicate

### Fouzaan Mohammed Hussain [16:58]

Yeah. Yes, yes, yes.

### Abdullah Maqsood [17:02]

with you at least.

### Fouzaan Mohammed Hussain [17:04]

Pakistan, where do you live?

### Abdullah Maqsood [17:05]

Uh. Karachi.

### Fouzaan Mohammed Hussain [17:08]

Karachi. Nice. I've got a lot of friends from Karachi. I used to live in Saudi. I was born and brought up in Saudi.

### Abdullah Maqsood [17:14]

Oh.

### Fouzaan Mohammed Hussain [17:15]

Yes, Riyadh, Riyadh and Jada.

### Abdullah Maqsood [17:18]

Yeah, uh, my invite to come back to India.

### Fouzaan Mohammed Hussain [17:21]

So I want like my dad wanted me to do my bachelor's over here, so that's why.

### Abdullah Maqsood [17:27]

Oh, OK. So after pester you are, are you going to go back to Saudi? Yeah.
