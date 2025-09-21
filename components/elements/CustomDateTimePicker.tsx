import { Dayjs } from "dayjs";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";

interface DateTimePickerProps {
  date: Dayjs | null;
  setDate: (date: Dayjs | null) => void;
  customStyle?: string;
}

export function CustomDateTimePicker({  date, setDate, customStyle }: DateTimePickerProps) {
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <DateTimePicker
        value={date}
        onChange={(newValue) => setDate(newValue)}
        slotProps={{
          textField: {
            variant: "outlined",
            className: `form-control form-control-solid mb-3 mb-lg-0 ${customStyle}`, // Bootstrap styling
            sx: {
              fontSize: "1.15rem",
              "& .MuiOutlinedInput-root": {
                fontSize: "1.15rem", // Font size inside input
                borderRadius: "0.625rem", // Bootstrap input rounding
                "& fieldset": {
                  padding: "1rem 1.5rem",
                  border: "none", // Remove border
                },
                "&:hover fieldset": {
                  border: "none", // Remove hover border
                },
                "&.Mui-focused fieldset": {
                  border: "none", // Remove focus border
                  boxShadow: "0 0 0 0.2rem rgba(13,110,253,.25)", // Bootstrap glow
                },
              },
            },
          },
          popper: {
            disablePortal: true,
            sx: {
              "& .MuiPickersDay-root": {
                fontSize: "1.045rem", // Increases day numbers inside calendar
              },
              "& .MuiTypography-root": {
                fontSize: "1.2rem", // Increases month/year header text
              },
            },
          },
        }}
      />
    </LocalizationProvider>
  );
}