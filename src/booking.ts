import {Component,Input,OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
type Lang='de'|'en'|'bs';
const labels={de:['Leistung','Ansprechpartner','Datum','Freie Termine','Name','Telefon','E-Mail','Termin anfragen','Anfrage erhalten. Bestätigung folgt.','Keine freien Termine','Buchung derzeit nicht verfügbar.','Bitte wählen Sie einen anderen Termin.'],en:['Service','Consultant','Date','Available times','Name','Phone','Email','Request appointment','Request received. Confirmation pending.','No available times','Booking currently unavailable.','Please choose another time.'],bs:['Usluga','Savjetnik','Datum','Slobodni termini','Ime','Telefon','E-mail','Zatraži termin','Zahtjev primljen. Čeka potvrdu.','Nema slobodnih termina','Rezervacije trenutno nisu dostupne.','Odaberite drugi termin.']};
@Component({selector:'app-booking',standalone:true,imports:[CommonModule,FormsModule],template:`
<div class="panel"><form (ngSubmit)="submit()" style="display:grid;gap:12px">
<label>{{l[0]}}<select name="service" [(ngModel)]="service" (ngModelChange)="load()" required><option value="">—</option><option *ngFor="let s of services" [value]="s.id">{{s.name}} ({{s.durationMinutes}} min)</option></select></label>
<label>{{l[1]}}<select name="employee" [(ngModel)]="employee" (ngModelChange)="load()" required><option value="">—</option><option *ngFor="let e of employees" [value]="e.id">{{e.name}}</option></select></label>
<label>{{l[2]}}<input type="date" name="date" [(ngModel)]="date" [min]="today" (ngModelChange)="load()" required></label>
<label>{{l[3]}}<select name="slot" [(ngModel)]="slot" required><option value="">—</option><option *ngFor="let s of slots" [value]="s">{{format(s)}}</option></select></label>
<p *ngIf="!busy && service && employee && date && !slots.length">{{l[9]}}</p>
<label>{{l[4]}}<input name="name" [(ngModel)]="name" required maxlength="150"></label>
<label>{{l[5]}}<input type="tel" name="phone" [(ngModel)]="phone" required maxlength="40"></label>
<label>{{l[6]}}<input type="email" name="email" [(ngModel)]="email" required maxlength="254"></label>
<button class="cta" type="submit" [disabled]="busy || !slot || !name || !phone || !email">{{l[7]}}</button>
<p role="status" *ngIf="message>=0">{{l[message]}}</p></form><a href="mailto:info@maiddipa.de">info@maiddipa.de</a></div>`})
export class BookingComponent implements OnInit{
@Input() lang:Lang='de';get l(){return labels[this.lang]}
api='https://saas-platform-ckdz.onrender.com/api/public/maid-dipa/booking';services:{id:string;name:string;durationMinutes:number}[]=[];employees:{id:string;name:string}[]=[];slots:string[]=[];service='';employee='';date='';slot='';name='';phone='';email='';busy=false;message=-1;seq=0;today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'}).format(new Date());
async get(path:string){const r=await fetch(this.api+path);if(!r.ok)throw Error(String(r.status));return r.json()}
async ngOnInit(){try{[this.services,this.employees]=await Promise.all([this.get('/services'),this.get('/employees')]);if(!this.services.length||!this.employees.length)this.message=10}catch{this.message=10}}
format(s:string){return new Intl.DateTimeFormat(this.lang==='bs'?'bs-BA':this.lang==='de'?'de-DE':'en-GB',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit',timeZoneName:'short'}).format(new Date(s))}
async load(){const seq=++this.seq;this.slot='';this.slots=[];this.message=-1;this.busy=false;if(!this.service||!this.employee||!this.date)return;this.busy=true;try{const data=await this.get('/availability?'+new URLSearchParams({serviceId:this.service,employeeId:this.employee,date:this.date}));if(seq===this.seq)this.slots=data}catch{if(seq===this.seq)this.message=10}finally{if(seq===this.seq)this.busy=false}}
async submit(){if(this.busy||!this.slots.includes(this.slot))return;this.busy=true;this.message=-1;try{const r=await fetch(this.api+'/appointments',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({serviceId:this.service,employeeId:this.employee,startUtc:new Date(this.slot).toISOString(),customerName:this.name.trim(),customerPhone:this.phone.trim(),customerEmail:this.email.trim()})});if(!r.ok){await this.load();this.message=r.status===409?11:10;return}this.name='';this.phone='';this.email='';await this.load();this.message=8}catch{this.message=10}finally{this.busy=false}}
}