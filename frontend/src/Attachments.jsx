import React,{useEffect,useState} from 'react';
import {Icon,formatDate} from './ui';

export const attachmentAccept='.pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg';
export function attachmentError(file){
 if(!file.size)return `${file.name}: the file is empty.`;
 if(file.size>5242880)return `${file.name}: choose a file up to 5 MB.`;
 if(!/\.(pdf|png|jpe?g)$/i.test(file.name))return `${file.name}: choose a PDF, PNG or JPEG file.`;
 if(!/^[A-Za-z0-9][A-Za-z0-9 ._-]{0,149}$/.test(file.name)||file.name.includes('..'))return `${file.name}: rename the file using letters, numbers, spaces, dots, hyphens or underscores (up to 150 characters).`;
 return '';
}

function PhotoPreview({file}){
 const [url,setUrl]=useState('');
 useEffect(()=>{if(!/\.(png|jpe?g)$/i.test(file.name))return;const next=URL.createObjectURL(file);setUrl(next);return()=>URL.revokeObjectURL(next)},[file]);
 return url?<img className="attachment-preview" src={url} alt={`Preview of ${file.name}`}/>:<Icon name="file"/>;
}

export function AttachmentPicker({files,onChange,onError,disabled}){
 function select(e){
  const selected=Array.from(e.target.files||[]),errors=selected.map(attachmentError).filter(Boolean);
  const additions=selected.filter(f=>!attachmentError(f)&&!files.some(x=>x.name===f.name&&x.size===f.size&&x.lastModified===f.lastModified));
  onChange([...files,...additions]);onError(errors.join(' '));e.target.value='';
 }
 return <div className="attachment-picker field-wide"><label className="field"><span>Attach photos and files</span><input type="file" multiple accept={attachmentAccept} disabled={disabled} onChange={select}/><small>PDF, PNG or JPEG, up to 5 MB per file. Select multiple files. They upload when you save the draft.</small></label>{files.length>0&&<ul className="attachment-list" aria-label="Selected attachments">{files.map((file,i)=><li className="attachment-item" key={`${file.name}-${file.size}-${file.lastModified}`}><PhotoPreview file={file}/><div className="attachment-info"><strong>{file.name}</strong><small>{(file.size/1024).toFixed(1)} KB · Ready to upload</small></div><button className="btn btn-secondary" type="button" disabled={disabled} aria-label={`Remove ${file.name}`} onClick={()=>onChange(files.filter((_,index)=>index!==i))}>Remove</button></li>)}</ul>}</div>;
}

export function SavedAttachments({items,applicationId}){
 return items.length>0&&<ul className="attachment-list" aria-label="Saved attachments">{items.map(d=><li className="attachment-item" key={d.id}><Icon name="file"/><div className="attachment-info"><a href={`/api/permits/${applicationId}/documents/files/${d.id}`}>{d.name}</a><small>Saved · Version {d.version} · {(d.size/1024).toFixed(1)} KB · {formatDate(d.uploadedAt)}</small></div></li>)}</ul>;
}
