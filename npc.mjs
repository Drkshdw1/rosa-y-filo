import {header, editPortrait} from './portrait.mjs';
import {moves} from './rules.mjs';

const fields = foundry.data.fields;
const conditions = Object.entries(moves).filter(([,move]) => move[2]);
const notes = {
  role: 'Papel en la historia',
  desire: '¿Qué desea?',
  limit: '¿Qué límite se niega a cruzar?',
  ties: 'Personas importantes e hilos',
  reactions: 'Movimientos y reacciones',
  notes: 'Notas'
};

export class NPC extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const framing = (min,max,initial) => new fields.NumberField({integer:true,required:true,nullable:false,min,max,initial});
    return {
      ...Object.fromEntries(['pronouns',...Object.keys(notes)].map(k => [k,new fields.StringField({initial:''})])),
      portraitx:framing(0,100,50),portraity:framing(0,100,50),portraitzoom:framing(100,300,100),
      conditions:new fields.SchemaField(Object.fromEntries(conditions.map(([key]) => [key,new fields.BooleanField({initial:false})])))
    };
  }
}

export class NPCSheet extends foundry.applications.api.HandlebarsApplicationMixin(foundry.applications.sheets.ActorSheetV2) {
  static DEFAULT_OPTIONS = {classes:['rosa-sheet'],position:{width:560,height:650},window:{resizable:true},
    form:{submitOnChange:true,closeOnSubmit:false},actions:{portrait(){editPortrait(this)}}};
  static PARTS = {body:{template:'systems/tsl-rosa/npc.hbs',scrollable:['']}};

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actor = this.document;
    return {...context,editable:this.isEditable,
      banner:header(actor,{name:'Personaje no jugador'},this.isEditable),
      notes:Object.entries(notes).map(([key,label])=>({key,label,value:actor.system[key]})),
      conditions:conditions.map(([key,move])=>({key,label:move[2],marked:actor.system.conditions[key]}))};
  }
}
