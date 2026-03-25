// src/components/ui/DatePickerWrapper.jsx
'use client';

import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

export default function DatePickerWrapper({ selected, onChange, ...props }) {
  return (
    <DatePicker
      selected={selected}
      onChange={onChange}
      className="input"
      dateFormat="dd/MM/yyyy"
      {...props}
    />
  );
}