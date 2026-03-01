import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

export const confirmAction = async (title: string, text: string = "You won't be able to revert this!") => {
    const result = await MySwal.fire({
        title,
        text,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, do it!',
        background: '#1a1b1e',
        color: '#fff'
    });
    
    return result.isConfirmed;
};

export const successAlert = (title: string, text?: string) => {
    MySwal.fire({
        title,
        text,
        icon: 'success',
        background: '#1a1b1e',
        color: '#fff',
        timer: 3000,
        showConfirmButton: false
    });
};
